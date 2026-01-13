"use strict";
const fs = require('fs/promises');
const path = require('path');
const { logger } = require('./logger');

async function loadEvents(client) {
  const eventsPath = path.join(__dirname, '../events');

  try {
    const files = await fs.readdir(eventsPath);
    const eventFiles = files.filter(f => f.endsWith('.js'));

    await Promise.all(eventFiles.map(async (file) => {
      const filePath = path.join(eventsPath, file);
      try {
        const event = require(filePath);
        if (event.once) {
          client.once(event.name, (...args) => event.execute(...args, client));
        } else {
          client.on(event.name, (...args) => event.execute(...args, client));
        }
        logger.info(`Loaded event: ${event.name}`);
      } catch (err) {
        logger.error(`Failed to load event ${file}:`, err);
      }
    }));

    logger.success('Discord events loaded');
  } catch (err) {
    logger.error('Failed to read events directory:', err);
  }
}

module.exports = { loadEvents };
