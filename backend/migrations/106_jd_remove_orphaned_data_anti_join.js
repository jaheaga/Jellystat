// The orphan cleanup used NOT IN (subquery). When the subquery's ids don't fit in work_mem, Postgres can't hash them and
// compares every row against every id: with ~145k episodes that pinned a core for over 20 minutes after each full sync.
// NOT EXISTS plans as a hash anti join and takes seconds. Rows whose key is NULL are kept, as NOT IN kept them.
exports.up = async function (knex) {
  try {
    await knex.schema.raw(`
    CREATE OR REPLACE PROCEDURE jd_remove_orphaned_data() AS $$
    BEGIN
        DELETE FROM public.jf_library_episodes e
        WHERE e."SeriesId" IS NOT NULL
        AND NOT EXISTS (SELECT 1 FROM public.jf_library_items i WHERE i."Id" = e."SeriesId");

        DELETE FROM public.jf_library_seasons s
        WHERE s."SeriesId" IS NOT NULL
        AND NOT EXISTS (SELECT 1 FROM public.jf_library_items i WHERE i."Id" = s."SeriesId");

        DELETE FROM public.jf_item_info f
        WHERE f."Type" = 'Item' AND f."Id" IS NOT NULL
        AND NOT EXISTS (SELECT 1 FROM public.jf_library_items i WHERE i."Id" = f."Id");

        DELETE FROM public.jf_item_info f
        WHERE f."Type" = 'Episode' AND f."Id" IS NOT NULL
        AND NOT EXISTS (SELECT 1 FROM public.jf_library_episodes e WHERE e."EpisodeId" = f."Id");
    END;
    $$ LANGUAGE plpgsql;
    `);
  } catch (error) {
    console.error(error);
    throw error;
  }
};

exports.down = async function (knex) {
  try {
    await knex.schema.raw(`
    CREATE OR REPLACE PROCEDURE jd_remove_orphaned_data() AS $$
    BEGIN
        DELETE FROM public.jf_library_episodes
        WHERE "SeriesId" NOT IN (
            SELECT "Id"
            FROM public.jf_library_items
        );

        DELETE FROM public.jf_library_seasons
        WHERE "SeriesId" NOT IN (
            SELECT "Id"
            FROM public.jf_library_items
        );

        DELETE FROM public.jf_item_info
        WHERE "Id" NOT IN (
            SELECT "Id"
            FROM public.jf_library_items
        )
        AND "Type" = 'Item';

        DELETE FROM public.jf_item_info
        WHERE "Id" NOT IN (
            SELECT "EpisodeId"
            FROM public.jf_library_episodes
        )
        AND "Type" = 'Episode';
    END;
    $$ LANGUAGE plpgsql;
    `);
  } catch (error) {
    console.error(error);
    throw error;
  }
};
