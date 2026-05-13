require('dotenv').config();

const {
    Client,
    GatewayIntentBits,
    ChannelType
} = require('discord.js');

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.GuildPresences,
        GatewayIntentBits.GuildVoiceStates
    ]
});

const Token = process.env.Token;
const ChannelId = process.env.ChannelId;

let StatsMessage = null;

async function UpdateStats() {
    try {
        const guild = client.guilds.cache.first();

        if (!guild) return;

        await guild.members.fetch();

        const OnlineMembers = guild.members.cache.filter(member => {
            return (
                member.presence &&
                member.presence.status !== 'offline' &&
                !member.user.bot
            );
        }).size;

        const VoiceChannels = guild.channels.cache.filter(
            channel => channel.type === ChannelType.GuildVoice
        );

        const ActiveVoiceChannels = VoiceChannels.filter(
            channel => channel.members.size > 0
        ).size;

        let UsersInVoice = 0;

        VoiceChannels.forEach(channel => {
            UsersInVoice += channel.members.filter(
                member => !member.user.bot
            ).size;
        });

        const TotalMembers = guild.memberCount;

        const content = `
📊 **Статистика сервера**

🟢 Онлайн: **${OnlineMembers}**
🎤 Активных голосовых: **${ActiveVoiceChannels}**
👥 В голосовых чатах: **${UsersInVoice}**
📈 Всего участников: **${TotalMembers}**

⏱ Обновлено: <t:${Math.floor(Date.now() / 1000)}:R>`;

        await StatsMessage.edit(content);
    }
    catch (err) {
        console.error('> Update error:\n', err);
    }
}

client.once('ready', async () => {
    const channel = await client.channels.fetch(ChannelId);

    if (!channel) {
        console.log('> Channel not found');
        return;
    }

    const messages = await channel.messages.fetch({ limit: 10 });

    StatsMessage = messages.find(
        msg => msg.author.id === client.user.id
    );

    if (!StatsMessage) {
        StatsMessage = await channel.send('Загрузка статистики...');
    }

    UpdateStats();

    setInterval(UpdateStats, 60000);
});

client.login(Token);