import postgres from "postgres";

if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not set");

// Small pool: serverless functions each hold their own connections.
export const sql = postgres(process.env.DATABASE_URL, { max: 3, onnotice: () => {} });

let ready: Promise<unknown> | undefined;

/** Creates the tables on first use, so a fresh database needs no migration step. */
export function db() {
  ready ??= sql`
    create table if not exists users (
      id serial primary key,
      username text unique not null,
      password_hash text not null,
      is_admin boolean not null default false,
      disabled boolean not null default false,
      profile jsonb,
      always_avoid text[] not null default '{}',
      created_at timestamptz not null default now()
    );
    create table if not exists sessions (
      token_hash text primary key,
      user_id int not null references users(id) on delete cascade,
      expires_at timestamptz not null
    );
    create table if not exists login_failures (
      username text not null,
      at timestamptz not null default now()
    );
    create table if not exists eaten (
      user_id int not null references users(id) on delete cascade,
      recipe_id text not null,
      at timestamptz not null default now()
    );
    create index if not exists eaten_user_at on eaten (user_id, at);
  `.simple().catch((e) => { ready = undefined; throw e; });
  return ready.then(() => sql);
}
