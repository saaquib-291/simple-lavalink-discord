const { SlashCommandBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('volume')
    .setDescription('Set volume')
    .addIntegerOption(o =>
      o.setName('level')
        .setDescription('Volume level (0-100)')
        .setMinValue(0)
        .setMaxValue(100)
        .setRequired(true)
    ),

  async execute(interaction, client) {
    const player = client.lavalink.getPlayer(interaction.guildId);
    
    if (!player) {
      return interaction.reply({ content: '❌ No player', ephemeral: true });
    }

    const volume = interaction.options.getInteger('level');
    await player.setVolume(volume);

    interaction.reply(`🔊 Volume set to **${volume}%**`);
  }
};
