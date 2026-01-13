const { REST, Routes, ActivityType } = require('discord.js');
const { logger } = require('../utils/logger');

module.exports = {
  name: 'ready',
  once: true,
  async execute(client) {
    logger.success(`Logged in as ${client.user.tag}`);

    client.user.setPresence({
      status: 'idle',
      activities: [{
        name: '/help for commands',
        type: ActivityType.Listening
      }]
    });

    client.lavalink.init({ id: client.user.id, username: client.user.username });
    logger.info('Lavalink manager initialized');

    const commands = client.commands.map(cmd => cmd.data.toJSON());
    const rest = new REST({ version: '10' }).setToken(process.env.TOKEN);

    try {
      logger.info(`Registering ${commands.length} slash commands...`);
      
      await rest.put(
        Routes.applicationCommands(client.user.id),
        { body: commands }
      );

      logger.success(`Successfully registered ${commands.length} slash commands`);
    } catch (error) {
      logger.error('Failed to register slash commands:', error);
    }
  }
};
