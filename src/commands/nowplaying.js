const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('nowplaying')
    .setDescription('Show the currently playing song'),

  async execute(interaction, client) {
    const player = client.lavalink.getPlayer(interaction.guildId);

    if (!player?.queue.current) {
      return interaction.reply({ content: '❌ Nothing is playing', ephemeral: true });
    }

    const track = player.queue.current.info;
    const position = player.position;
    const duration = track.duration;

    const progress = Math.round((position / duration) * 20);
    const progressBar = '▬'.repeat(progress) + '🔘' + '▬'.repeat(20 - progress);

    const embed = new EmbedBuilder()
      .setColor('#00b0f4')
      .setTitle('🎵 Now Playing')
      .setDescription(`**${track.title}**`)
      .addFields(
        { name: 'Author', value: track.author || 'Unknown', inline: true },
        { name: 'Duration', value: `${msToTime(position)} / ${msToTime(duration)}`, inline: true },
        { name: 'Progress', value: progressBar, inline: false }
      );

    if (track.artworkUrl) {
      embed.setThumbnail(track.artworkUrl);
    }

    interaction.reply({ embeds: [embed] });
  }
};

function msToTime(ms) {
  const s = Math.floor(ms / 1000);
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${m}:${sec.toString().padStart(2, '0')}`;
}
