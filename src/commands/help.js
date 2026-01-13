const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('help')
    .setDescription('Show all available commands'),

  async execute(interaction, client) {
    const commands = [
      {
        name: '🎵 Music Playback',
        commands: [
          { name: '/play', description: 'Search and play a song (shows top 5 results)' },
          { name: '/pause', description: 'Pause the current song' },
          { name: '/resume', description: 'Resume playback' },
          { name: '/stop', description: 'Stop playback and clear the queue' },
          { name: '/skip', description: 'Skip to the next song' }
        ]
      },
      {
        name: '📋 Queue Management',
        commands: [
          { name: '/queue', description: 'View the current queue' },
          { name: '/nowplaying', description: 'Show the currently playing song' },
          { name: '/shuffle', description: 'Shuffle the queue' },
          { name: '/loop', description: 'Set loop mode (off/track/queue)' }
        ]
      },
      {
        name: '🔧 Settings',
        commands: [
          { name: '/volume', description: 'Set the volume (0-100)' },
          { name: '/help', description: 'Show this help message' }
        ]
      }
    ];

    const embed = new EmbedBuilder()
      .setColor('#00b0f4')
      .setTitle('🎶 Music Bot Commands')
      .setDescription('Here are all the available commands:')
      .setFooter({ text: `${client.commands.size} commands available` })
      .setTimestamp();

    for (const category of commands) {
      embed.addFields({
        name: category.name,
        value: category.commands
          .map(cmd => `\`${cmd.name}\` - ${cmd.description}`)
          .join('\n'),
        inline: false
      });
    }

    interaction.reply({ embeds: [embed] });
  }
};
