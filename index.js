"use strict";
require('dotenv').config();
const { Client, GatewayIntentBits, Collection, ActivityType } = require('discord.js');
const { LavalinkManager } = require('lavalink-client');
const { loadCommands } = require('./src/utils/commandLoader');
const { loadEvents } = require('./src/utils/eventLoader');
const { logger } = require('./src/utils/logger');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildVoiceStates
  ]
});

client.commands = new Collection();

const publicNodes = [
  {
    id: 'lavalink-v4-1',
    host: 'lavalinkv4.serenetia.com',
    port: 443,
    authorization: 'https://dsc.gg/ajidevserver',
    secure: true
  },
  {
    id: 'lavalink-v4-2',
    host: 'lavalinkv4.serenetia.com',
    port: 80,
    authorization: 'https://dsc.gg/ajidevserver',
    secure: false
  },
  {
    id: 'lavalink-jirayu',
    host: 'lavalink.jirayu.net',
    port: 443,
    authorization: 'youshallnotpass',
    secure: true
  }
];

const nodes = process.env.LAVALINK_HOST
  ? [{
    id: 'custom',
    host: process.env.LAVALINK_HOST,
    port: parseInt(process.env.LAVALINK_PORT) || 2333,
    authorization: process.env.LAVALINK_PASSWORD || 'youshallnotpass',
    secure: process.env.LAVALINK_SECURE === 'true'
  }]
  : publicNodes;

client.lavalink = new LavalinkManager({
  nodes,
  sendToShard: (guildId, payload) => {
    const guild = client.guilds.cache.get(guildId);
    if (guild) guild.shard.send(payload);
  },
  autoSkip: true,
  client: {
    id: process.env.CLIENT_ID || 'placeholder',
    username: 'MusicBot'
  },
  playerOptions: {
    defaultSearchPlatform: 'ytsearch',
    onDisconnect: {
      autoReconnect: true,
      destroyPlayer: false
    },
    onEmptyQueue: {
      destroyAfterMs: 30000
    }
  }
});

client.on('raw', (data) => {
  client.lavalink.sendRawData(data);
});

function setIdleStatus() {
  client.user.setPresence({
    status: 'idle',
    activities: [{
      name: '/help for commands',
      type: ActivityType.Listening
    }]
  });
}

function setPlayingStatus(trackTitle) {
  client.user.setPresence({
    status: 'online',
    activities: [{
      name: trackTitle,
      type: ActivityType.Listening
    }]
  });
}

client.lavalink.on('trackStart', (player, track) => {
  logger.info(`Now playing: ${track.info.title}`);
  setPlayingStatus(track.info.title);
});

client.lavalink.on('trackEnd', (player, track, reason) => {
  const activePlayers = [...client.lavalink.players.values()].filter(p => p.playing);
  if (activePlayers.length === 0) {
    setIdleStatus();
  }
});

client.lavalink.on('queueEnd', (player) => {
  logger.info('Queue ended');
  const activePlayers = [...client.lavalink.players.values()].filter(p => p.playing && p.guildId !== player.guildId);
  if (activePlayers.length === 0) {
    setIdleStatus();
  }
});

client.lavalink.on('playerDestroy', (player) => {
  const activePlayers = [...client.lavalink.players.values()].filter(p => p.playing);
  if (activePlayers.length === 0) {
    setIdleStatus();
  }
});

(async () => {
  try {
    await loadCommands(client);
    await loadEvents(client);
    await client.login(process.env.TOKEN);
  } catch (err) {
    logger.error('Startup failed:', err);
    process.exit(1);
  }
})();

process.on('SIGINT', () => {
  logger.info('Shutting down...');
  client.destroy();
  process.exit(0);
});
