create table public.problems (
  id bigint generated always as identity not null,
  name character varying(50) not null,
  description character varying(100) null,
  dificulity text not null,
  topics text[] not null default '{}'::text[],
  problemdescription text not null,
  example text not null,
  created_at timestamp with time zone not null default now(),
  constraint problems_pkey primary key (id),
  constraint problems_name_key unique (name),
  constraint problems_dificulity_check check (
    (
      dificulity = any (array['Easy'::text, 'Mid'::text, 'Hard'::text])
    )
  )
) TABLESPACE pg_default;

create table public.user_problems (
  user_id uuid not null,
  problem_id bigint not null,
  is_done boolean not null default false,
  is_starred boolean not null default false,
  updated_at timestamp with time zone not null default now(),
  constraint user_problems_pkey primary key (user_id, problem_id),
  constraint user_problems_problem_id_fkey foreign KEY (problem_id) references problems (id) on delete CASCADE,
  constraint user_problems_user_id_fkey foreign KEY (user_id) references users (id) on delete CASCADE
) TABLESPACE pg_default;

create table public.users (
  id uuid not null,
  username text null,
  created_at timestamp with time zone not null default now(),
  constraint users_pkey primary key (id),
  constraint users_username_key unique (username),
  constraint users_id_fkey foreign KEY (id) references auth.users (id) on delete CASCADE
) TABLESPACE pg_default;