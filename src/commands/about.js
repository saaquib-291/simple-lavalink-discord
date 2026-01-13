"use strict";
const { SlashCommandBuilder, EmbedBuilder, version: djsVersion } = require('discord.js');
const config = require('../utils/config');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('about')
        .setDescription('Show bot information (Owner Only)'),

    async execute(interaction, client) {
        if (interaction.user.id !== process.env.OWNER_ID) {
            return interaction.reply({ content: '❌ Only the owner can use this command.', ephemeral: true });
        }

        const embed = new EmbedBuilder()
            .setColor(config.get().embedColor)
            .setTitle('ℹ️ About Bot')
            .addFields(
                { name: 'Node.js', value: process.version, inline: true },
                { name: 'Discord.js', value: `v${djsVersion}`, inline: true },
                { name: 'Lavalink Info', value: 'Serenetia & Jirayu Nodes', inline: true }
            )
            .setFooter({ text: `Logged in as ${client.user.tag}` });

        await interaction.reply({ embeds: [embed], ephemeral: true });
    }
};
