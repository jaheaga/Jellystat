// The library sync looks up episodes by series. Without this index every lookup scanned the whole
// episodes table, which kept Postgres at full CPU for over an hour on a 146k-episode library.
// Seasons already have the same index (migration 103).
exports.up = async function (knex) {
  await knex.schema.raw(`
    CREATE INDEX IF NOT EXISTS jf_library_episodes_seriesid_idx
    ON public.jf_library_episodes ("SeriesId");
  `);
};

exports.down = async function (knex) {
  await knex.schema.raw(`DROP INDEX IF EXISTS public.jf_library_episodes_seriesid_idx;`);
};
