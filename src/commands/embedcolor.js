"use strict";
const { SlashCommandBuilder } = require('discord.js');
const config = require('../utils/config');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('embedcolor')
        .setDescription('Set the bot embed color (Owner Only)')
        .addStringOption(option =>
            option.setName('color')
                .setDescription('Hex color code (e.g. #ff0000)')
                .setRequired(true)),

    async execute(interaction, client) {
        if (interaction.user.id !== process.env.OWNER_ID) {
            return interaction.reply({ content: '❌ Only the owner can use this command.', ephemeral: true });
        }

        const color = interaction.options.getString('color');
        const hexRegex = /^#[0-9A-F]{6}$/i;

        if (!hexRegex.test(color)) {
            return interaction.reply({ content: '❌ Invalid hex color format. Use #RRGGBB', ephemeral: true });
        }

        config.set('embedColor', color);
        await interaction.reply({ content: `✅ Embed color updated to \`${color}\``, ephemeral: true });
    }
};
