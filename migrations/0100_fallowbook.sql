-- What a farm spends, $ an acre. One row for each workspace. The lists hold {name, amount}.
create table costs (
  id text primary key,
  workspace_id text not null references organization(id) on delete cascade,
  plant text not null default '[]',
  rest text not null default '[]',
  harvest real not null default 0,
  per_bushel real not null default 0,
  land real not null default 0,
  price real not null default 0,
  source text not null default '',
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);
create unique index costs_workspace on costs (workspace_id);

create table field (
  id text primary key,
  workspace_id text not null references organization(id) on delete cascade,
  name text not null,
  acres real not null,
  place text not null default '',
  soil text not null default '',
  notes text not null default '',
  archived integer not null default 0,
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);
create index field_workspace on field (workspace_id, name);

-- One wheat harvest on a field, and what stood there the summer before.
create table harvest (
  id text primary key,
  workspace_id text not null references organization(id) on delete cascade,
  field_id text not null references field(id) on delete cascade,
  year integer not null,
  after text not null check (after in ('wheat', 'rest')),
  bushels real not null check (bushels >= 0),
  water real,
  price real,
  note text not null default '',
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  unique (field_id, year)
);
create index harvest_workspace on harvest (workspace_id, field_id, year);

-- One fall on one field: the numbers as they were, the choice, who made it and why.
create table fall (
  id text primary key,
  workspace_id text not null references organization(id) on delete cascade,
  field_id text not null references field(id) on delete cascade,
  year integer not null,
  water real,
  water_by text not null default '',
  water_on text not null default '',
  price real not null,
  costs text not null,
  again text not null,
  after text not null,
  yields_from text not null default 'typed',
  choice text not null default 'open' check (choice in ('open', 'again', 'rest')),
  chosen_by text not null default '',
  chosen_on text not null default '',
  why text not null default '',
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  unique (field_id, year)
);
create index fall_workspace on fall (workspace_id, year);
