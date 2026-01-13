const { SlashCommandBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('shuffle')
    .setDescription('Shuffle the queue'),

  async execute(interaction, client) {
    const player = client.lavalink.getPlayer(interaction.guildId);

    if (!player?.queue.tracks.length) {
      return interaction.reply({ content: '❌ Queue is empty', ephemeral: true });
    }

    player.queue.shuffle();
    interaction.reply('🔀 Queue shuffled');
  }
};
