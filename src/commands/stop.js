const { SlashCommandBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('stop')
    .setDescription('Stop playback and clear queue'),

  async execute(interaction, client) {
    const player = client.lavalink.getPlayer(interaction.guildId);

    if (!player) {
      return interaction.reply({ content: '❌ Nothing to stop', ephemeral: true });
    }

    await player.destroy();
    interaction.reply('⏹️ Playback stopped and queue cleared');
  }
};
