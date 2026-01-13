"use strict";
const fs = require('fs');
const path = require('path');
const { logger } = require('./logger');

const configPath = path.resolve(__dirname, '../../botConfig.json');

const defaults = {
    embedColor: '#00b0f4'
};

let configCache = null;

function loadConfig() {
    if (configCache) return configCache;

    if (!fs.existsSync(configPath)) {
        configCache = { ...defaults };
        saveConfig();
        return configCache;
    }

    try {
        const raw = fs.readFileSync(configPath, 'utf-8');
        configCache = { ...defaults, ...JSON.parse(raw) };
    } catch (err) {
        logger.error('Failed to load config, using defaults:', err);
        configCache = { ...defaults };
    }
    return configCache;
}

function saveConfig() {
    try {
        fs.writeFileSync(configPath, JSON.stringify(configCache, null, 2));
    } catch (err) {
        logger.error('Failed to save config:', err);
    }
}

module.exports = {
    get: () => loadConfig(),
    set: (key, value) => {
        const config = loadConfig();
        config[key] = value;
        saveConfig();
        return config;
    }
};
