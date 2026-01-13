const { SlashCommandBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('loop')
    .setDescription('Set loop mode')
    .addStringOption(o =>
      o.setName('mode')
        .setDescription('Loop mode to set')
        .setRequired(true)
        .addChoices(
          { name: 'Off', value: 'off' },
          { name: 'Track', value: 'track' },
          { name: 'Queue', value: 'queue' }
        )
    ),

  async execute(interaction, client) {
    const player = client.lavalink.getPlayer(interaction.guildId);
    
    if (!player) {
      return interaction.reply({ content: '❌ No player', ephemeral: true });
    }

    const mode = interaction.options.getString('mode');
    
    player.setRepeatMode(mode);

    const modeNames = { off: 'Off', track: 'Track', queue: 'Queue' };
    interaction.reply(`🔁 Loop mode set to **${modeNames[mode]}**`);
  }
};
