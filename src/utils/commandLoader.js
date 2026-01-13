"use strict";
const fs = require('fs/promises');
const path = require('path');
const { logger } = require('./logger');

async function loadCommands(client) {
    const commandsPath = path.join(__dirname, '../commands');

    try {
        const files = await fs.readdir(commandsPath);
        const commandFiles = files.filter(file => file.endsWith('.js'));



        await Promise.all(commandFiles.map(async (file) => {
            const filePath = path.join(commandsPath, file);
            try {
                const command = require(filePath);
                if ('data' in command && 'execute' in command) {
                    client.commands.set(command.data.name, command);
                    logger.info(`Loaded command: ${command.data.name}`);
                } else {
                    logger.warn(`Command at ${filePath} is missing required "data" or "execute" property`);
                }
            } catch (err) {
                logger.error(`Failed to load command ${file}:`, err);
            }
        }));

        logger.success(`Loaded ${client.commands.size} commands`);
    } catch (err) {
        logger.error('Failed to read commands directory:', err);
    }
}

module.exports = { loadCommands };
