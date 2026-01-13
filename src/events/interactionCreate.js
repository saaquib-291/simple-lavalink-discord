const { logger } = require('../utils/logger');

module.exports = {
  name: 'interactionCreate',
  async execute(interaction, client) {
    if (interaction.isChatInputCommand()) {
      const command = client.commands.get(interaction.commandName);
      if (!command) return;

      try {
        await command.execute(interaction, client);
      } catch (error) {
        logger.error(`Error executing ${interaction.commandName}:`, error);

        const errorMessage = { content: '❌ Error executing command', ephemeral: true };

        try {
          if (interaction.replied || interaction.deferred) {
            await interaction.followUp(errorMessage);
          } else {
            await interaction.reply(errorMessage);
          }
        } catch (replyError) {
          logger.error('Failed to send error response:', replyError);
        }
      }
      return;
    }

    if (interaction.isStringSelectMenu()) {
      // Check if it's a play select menu
      if (interaction.customId.startsWith('play_select_')) {
        const playCommand = client.commands.get('play');
        if (playCommand?.handleSelect) {
          try {
            await playCommand.handleSelect(interaction, client);
          } catch (error) {
            logger.error('Error handling play select:', error);
            try {
              await interaction.reply({ content: '❌ Error selecting track', ephemeral: true });
            } catch {}
          }
        }
      }
    }
  }
};
