const { SlashCommandBuilder, ActionRowBuilder, StringSelectMenuBuilder, EmbedBuilder } = require('discord.js');
const config = require('../utils/config');

const { TTLCache } = require('../utils/cache');
const pendingSearches = new TTLCache(60000);

module.exports = {
  data: new SlashCommandBuilder()
    .setName('play')
    .setDescription('Play a song')
    .addStringOption(o =>
      o.setName('query')
        .setDescription('Song name or URL')
        .setRequired(true)
    ),

  async execute(interaction, client) {
    await interaction.deferReply();

    const voice = interaction.member.voice.channel;
    if (!voice) {
      return interaction.followUp('❌ Join a voice channel first');
    }

    const query = interaction.options.getString('query');

    let player = client.lavalink.getPlayer(interaction.guildId);

    if (!player) {
      player = client.lavalink.createPlayer({
        guildId: interaction.guildId,
        voiceChannelId: voice.id,
        textChannelId: interaction.channelId,
        selfDeaf: true
      });
    }

    if (!player.connected) {
      await player.connect();
    }

    if (query.startsWith('http')) {
      const result = await player.search({ query }, interaction.user);

      if (!result.tracks.length) {
        return interaction.followUp('❌ No results found');
      }

      if (result.loadType === 'playlist') {
        for (const track of result.tracks) {
          player.queue.add(track);
        }
        await interaction.followUp(`✅ Added **${result.tracks.length}** tracks from **${result.playlist?.name || 'playlist'}**`);
      } else {
        player.queue.add(result.tracks[0]);
        await interaction.followUp(`✅ Added **${result.tracks[0].info.title}**`);
      }

      if (!player.playing && !player.paused) {
        await player.play();
      }
      return;
    }

    const result = await player.search({
      query,
      source: 'ytsearch'
    }, interaction.user);

    if (!result.tracks.length) {
      return interaction.followUp('❌ No results found');
    }

    const tracks = result.tracks.slice(0, 5);

    const selectMenu = new StringSelectMenuBuilder()
      .setCustomId(`play_select_${interaction.id}`)
      .setPlaceholder('Select a song to play')
      .addOptions(
        tracks.map((track, index) => ({
          label: truncate(track.info.title, 100),
          description: truncate(`${track.info.author} • ${msToTime(track.info.duration)}`, 100),
          value: index.toString()
        }))
      );

    const row = new ActionRowBuilder().addComponents(selectMenu);

    const embed = new EmbedBuilder()
      .setColor(config.get().embedColor)
      .setTitle('🔍 Search Results')
      .setDescription(
        tracks.map((track, i) =>
          `**${i + 1}.** [${track.info.title}](${track.info.uri})\n` +
          `└ ${track.info.author} • ${msToTime(track.info.duration)}`
        ).join('\n\n')
      )
      .setFooter({ text: 'Select a song from the dropdown below' });

    const response = await interaction.followUp({
      embeds: [embed],
      components: [row]
    });

    pendingSearches.set(`play_select_${interaction.id}`, {
      tracks,
      guildId: interaction.guildId,
      userId: interaction.user.id,
      timestamp: Date.now()
    });


  },

  async handleSelect(interaction, client) {
    const searchData = pendingSearches.get(interaction.customId);

    if (!searchData) {
      return interaction.reply({ content: '❌ This selection has expired', ephemeral: true });
    }

    if (searchData.userId !== interaction.user.id) {
      return interaction.reply({ content: '❌ This is not your search', ephemeral: true });
    }

    const selectedIndex = parseInt(interaction.values[0]);
    const track = searchData.tracks[selectedIndex];

    const player = client.lavalink.getPlayer(searchData.guildId);

    if (!player) {
      return interaction.reply({ content: '❌ Player no longer exists', ephemeral: true });
    }

    player.queue.add(track);

    if (!player.playing && !player.paused) {
      await player.play();
    }

    pendingSearches.delete(interaction.customId);

    await interaction.update({
      content: `✅ Added **${track.info.title}** to the queue`,
      embeds: [],
      components: []
    });
  },

  pendingSearches
};

function msToTime(ms) {
  const s = Math.floor(ms / 1000);
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${m}:${sec.toString().padStart(2, '0')}`;
}

function truncate(str, length) {
  return str.length > length ? str.slice(0, length - 3) + '...' : str;
}
