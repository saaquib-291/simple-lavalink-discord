"use strict";
const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const config = require('../utils/config');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('settings')
        .setDescription('View system stats and settings (Owner Only)'),

    async execute(interaction, client) {
        if (interaction.user.id !== process.env.OWNER_ID) {
            return interaction.reply({ content: '❌ Only the owner can use this command.', ephemeral: true });
        }

        const memUsage = process.memoryUsage();
        const heapUsed = (memUsage.heapUsed / 1024 / 1024).toFixed(2);
        const rss = (memUsage.rss / 1024 / 1024).toFixed(2);
        const uptime = msToTime(client.uptime);

        const embed = new EmbedBuilder()
            .setColor(config.get().embedColor)
            .setTitle('⚙️ System Stats')
            .addFields(
                { name: '💾 Heap Usage', value: `${heapUsed} MB`, inline: true },
                { name: '🔋 RSS', value: `${rss} MB`, inline: true },
                { name: '⏱️ Uptime', value: uptime, inline: true },
                { name: '📡 Ping', value: `${client.ws.ping}ms`, inline: true },
                { name: '🎨 Current Color', value: config.get().embedColor, inline: true }
            );

        await interaction.reply({ embeds: [embed], ephemeral: true });
    }
};

function msToTime(ms) {
    const d = Math.floor(ms / (1000 * 60 * 60 * 24));
    const h = Math.floor((ms % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const m = Math.floor((ms % (1000 * 60 * 60)) / (1000 * 60));
    const s = Math.floor((ms % (1000 * 60)) / 1000);
    return `${d}d ${h}h ${m}m ${s}s`;
}
