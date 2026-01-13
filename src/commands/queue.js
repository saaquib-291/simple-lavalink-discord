const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('queue')
    .setDescription('Show the music queue'),

  async execute(interaction, client) {
    const player = client.lavalink.getPlayer(interaction.guildId);

    if (!player || (!player.queue.current && !player.queue.tracks.length)) {
      return interaction.reply({ content: '❌ Queue is empty', ephemeral: true });
    }

    const current = player.queue.current;
    const tracks = player.queue.tracks;

    const embed = new EmbedBuilder()
      .setColor('#00b0f4')
      .setTitle('🎵 Music Queue')
      .setDescription(
        `**Now Playing:**\n${current?.info.title || 'None'}\n\n` +
        `**Up Next:**\n${
          tracks.length
            ? tracks.slice(0, 10)
                .map((t, i) => `${i + 1}. ${t.info.title}`)
                .join('\n')
            : 'Nothing'
        }${tracks.length > 10 ? `\n... and ${tracks.length - 10} more` : ''}`
      )
      .setFooter({ text: `${tracks.length} tracks in queue` });

    interaction.reply({ embeds: [embed] });
  }
};
