const { SlashCommandBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('resume')
    .setDescription('Resume playback'),

  async execute(interaction, client) {
    const player = client.lavalink.getPlayer(interaction.guildId);

    if (!player?.queue.current) {
      return interaction.reply({ content: '❌ Nothing is paused', ephemeral: true });
    }

    if (!player.paused) {
      return interaction.reply({ content: '❌ Already playing', ephemeral: true });
    }

    await player.resume();
    interaction.reply('▶️ Resumed');
  }
};
