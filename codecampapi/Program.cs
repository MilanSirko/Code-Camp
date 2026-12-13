using Supabase.Postgrest.Attributes;
using Supabase.Postgrest.Models;
using System.Net.Http.Json;
using System.Text.Json.Serialization;
using static Supabase.Postgrest.Constants;
using Microsoft.AspNetCore.RateLimiting;
using System.Threading.RateLimiting;

var builder = WebApplication.CreateBuilder(args);
var port = "5000";
builder.WebHost.UseUrls($"http://0.0.0.0:{port}");

builder.Services.AddControllers();
builder.Services.AddOpenApi();

var supabaseUrl = builder.Configuration["Supabase:Url"]
    ?? throw new InvalidOperationException("There are no supabase url");
var supabaseKey = builder.Configuration["Supabase:AnonKey"]
    ?? throw new InvalidOperationException("There are no supabase anon key");

builder.Services.AddSingleton(_ => new Supabase.Client(supabaseUrl, supabaseKey));

builder.Services.AddCors(options =>
{
    options.AddPolicy("FrontendPolicy", policy =>
    {
        policy.WithOrigins(
                "http://localhost:5173",
                "http://localhost:3000",
                "https://code-camp-web.vercel.app"

              )
              .AllowAnyHeader()
              .AllowAnyMethod();
    });
});

var apiKey = builder.Configuration["CompilerApi:Key"]
    ?? builder.Configuration["CompilerApi:ApiKey"]
    ?? throw new InvalidOperationException("Hiányzik a CompilerApi kulcs konfiguráció.");
var compilerBaseUrl = builder.Configuration["CompilerApi:BaseUrl"]
    ?? "https://api.onlinecompiler.io/api/";
var compilerUri = new Uri(compilerBaseUrl, UriKind.Absolute);
var compilerPath = compilerUri.AbsolutePath.TrimEnd('/');
if (compilerPath.EndsWith("/run-code", StringComparison.OrdinalIgnoreCase))
{
    compilerPath = compilerPath[..^"run-code".Length] + "run-code-sync";
}
else if (!compilerPath.EndsWith("/run-code-sync", StringComparison.OrdinalIgnoreCase))
{
    if (string.IsNullOrEmpty(compilerPath)) compilerPath = "/api";
    compilerPath += "/run-code-sync";
}
var compilerRunUrl = new UriBuilder(compilerUri) { Path = compilerPath + "/" }.Uri.ToString();

builder.Services.AddHttpClient("CompilerApi", client =>
{
    client.BaseAddress = new Uri(compilerBaseUrl);
    client.Timeout = TimeSpan.FromSeconds(30);
    client.DefaultRequestHeaders.TryAddWithoutValidation("Authorization", apiKey);
});

builder.Services.AddRateLimiter(options =>
{
    options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
    options.GlobalLimiter = PartitionedRateLimiter.Create<HttpContext, string>(httpContext =>
    {
        var ip = httpContext.Connection.RemoteIpAddress?.ToString() ?? "unknown";

        return RateLimitPartition.GetFixedWindowLimiter(
            partitionKey: ip,
            factory: _ => new FixedWindowRateLimiterOptions
            {
                PermitLimit = 30,
                Window = TimeSpan.FromMinutes(1),
                QueueProcessingOrder = QueueProcessingOrder.OldestFirst,
                QueueLimit = 0 
            });
    });
});

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}


app.MapGet("/", () => Results.Ok(new { status = true, message = "Server is running" }));

app.MapGet("/api/problems", async (string? dificulity, string? topic, Supabase.Client sp) =>
{
    try
    {
        var query = sp.From<Problems>().Select("*");

        if (!string.IsNullOrEmpty(dificulity))
        {
            query = query.Filter("dificulity", "eq", dificulity);
        }

        if (!string.IsNullOrEmpty(topic))
        {
            var keres = topic.ToLower();
            query = query.Filter("topics", Operator.Contains, new List<string> { keres });
        }

        var problems = await query.Get();
        if (problems.Models.Count == 0)
        {
            return Results.NotFound("No problems found.");
        }

        return Results.Ok(problems.Models);
    }
    catch (Exception ex)
    {
        return Results.Problem(ex.Message);
    }
});

app.MapGet("/api/problems/{id:int}", async (int id, Supabase.Client sp) =>
{
    try
    {
        var problems = await sp.From<Problems>()
            .Select("*")
            .Filter("id", Operator.Equals, id)
            .Get();

        if (problems.Models.Count == 0)
        {
            return Results.NotFound($"Problem with ID {id} not found.");
        }

        return Results.Ok(problems.Models[0]);
    }
    catch (Exception ex)
    {
        return Results.Problem(ex.Message);
    }
});

app.MapPost("/api/run-code", async (
    RunSyncCodeRequest req,
    IHttpClientFactory httpClientFactory,
    CancellationToken ct) =>
{
    if (string.IsNullOrWhiteSpace(req.Code))
    {
        return Results.BadRequest(new { error = "The code cant be empty" });
    }

    var client = httpClientFactory.CreateClient("CompilerApi");

    var payload = new
    {
        compiler = req.Compiler,
        code = req.Code,
        input = req.Input ?? string.Empty
    };

    using var response = await client.PostAsJsonAsync(compilerRunUrl, payload, ct);

    if (!response.IsSuccessStatusCode)
    {
        var err = await response.Content.ReadAsStringAsync(ct);
        if (err.TrimStart().StartsWith("<!DOCTYPE", StringComparison.OrdinalIgnoreCase)
            || err.TrimStart().StartsWith("<html", StringComparison.OrdinalIgnoreCase))
        {
            err = $"Compiler API returned HTTP {(int)response.StatusCode}. Check CompilerApi:BaseUrl in the Render environment. Request URL: {compilerRunUrl}";
        }
        return Results.Problem(
            detail: string.IsNullOrWhiteSpace(err) ? response.ReasonPhrase : err,
            statusCode: (int)response.StatusCode);
    }

    var result = await response.Content
        .ReadFromJsonAsync<OnlineCompilerSyncResponse>(cancellationToken: ct);

    return Results.Ok(result);
});

app.UseHttpsRedirection();
app.UseCors("FrontendPolicy");
app.UseRateLimiter();
app.UseAuthorization();
app.MapControllers();

app.Run();

record RunSyncCodeRequest(string Compiler, string Code, string? Input);

record OnlineCompilerSyncResponse(
    [property: JsonPropertyName("output")] string? Output,
    [property: JsonPropertyName("error")] string? Error,
    [property: JsonPropertyName("status")] string? Status,
    [property: JsonPropertyName("exit_code")] int? ExitCode
);

[Table("problems")]
public class Problems : BaseModel
{
    [PrimaryKey("id")] public int Id { get; set; }
    [Column("name")] public string Name { get; set; } = string.Empty;
    [Column("description")] public string Description { get; set; }
    [Column("dificulity")] public string Dificulity { get; set; } = string.Empty;
    [Column("topics")] public string[] Topics { get; set; } = Array.Empty<string>();
    [Column("problemdescription")] public string ProblemDescription { get; set; } = string.Empty;
    [Column("example")] public string Example { get; set; } = string.Empty;
    [Column("created_at")] public DateTime CreatedAt { get; set; }
}
