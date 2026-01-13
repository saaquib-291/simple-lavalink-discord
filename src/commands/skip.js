const { SlashCommandBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('skip')
    .setDescription('Skip the current song'),

  async execute(interaction, client) {
    const player = client.lavalink.getPlayer(interaction.guildId);

    if (!player || !player.queue.current) {
      return interaction.reply({ content: '❌ Nothing is playing', ephemeral: true });
    }

    const currentTrack = player.queue.current;
    const nextTrack = player.queue.tracks[0];

    await player.skip();

    let message = `⏭️ Skipped **${currentTrack.info.title}**`;
    if (nextTrack) {
      message += `\n🎶 Now playing: **${nextTrack.info.title}**`;
    } else {
      message += `\n⏹️ Queue ended`;
    }

    await interaction.reply(message);
  }
};
