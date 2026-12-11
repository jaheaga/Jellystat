// Open plays remember whether they are live (a TV channel, or a stream with no runtime), so a return to the
// same channel is recorded as a new play instead of being joined to the earlier one.
exports.up = async function (knex) {
  try {
    await knex.schema.raw(`ALTER TABLE public.jf_activity_watchdog ADD COLUMN IF NOT EXISTS "IsLive" boolean;`);
  } catch (error) {
    console.error(error);
    throw error;
  }
};

exports.down = async function (knex) {
  try {
    await knex.schema.raw(`ALTER TABLE public.jf_activity_watchdog DROP COLUMN IF EXISTS "IsLive";`);
  } catch (error) {
    console.error(error);
    throw error;
  }
};
