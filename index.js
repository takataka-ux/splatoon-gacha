const {
  Client,
  GatewayIntentBits,
  SlashCommandBuilder,
  REST,
  Routes,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  StringSelectMenuBuilder,
  ChannelType
} = require("discord.js");

const config = {
  token: process.env.token,
  clientId: process.env.clientId,
  guildId: process.env.guildId
};

const client = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.DirectMessages],
  partials: ["CHANNEL"]
});


const sessions = {}; 
const userToChannel = {}; 

function createEmptySession(channelId) {
  return {
    firstUser: null,
    secondUser: null,
    firstUserSelected: null,
    secondUserSelected: null,
    lastAllWeapons: [],
    resultChannelId: channelId,
    fixedRule: null
  };
}

function getSession(channelId) {
  if (!channelId) return null;
  if (!sessions[channelId]) sessions[channelId] = createEmptySession(channelId);
  return sessions[channelId];
}


const rules = ["ガチエリア", "ガチヤグラ", "ガチホコ", "ガチアサリ"];

const stages = [
  "スメーシーワールド","ゴンズイ地区","マヒマヒリゾート＆スパ","マサバ海峡大橋",
  "ザトウマーケット","チョウザメ造船","キンメダイ美術館","ナメロウ金属",
  "マテガイ放水路","海女美術大学","ヤガラ市場","ユノハナ大渓谷","クサヤ温泉",
  "ヒラメが丘団地","マンタマリア号","ナンプラー遺跡","タラポートショッピングパーク",
  "コンブトラック","オヒョウ海運","タカアシ経済特区","バイガイ亭","ネギトロ炭鉱",
  "カジキ空港","リュウグウターミナル","デカライン高架下"
];

const weapons = [
  "ボールドマーカー","ボールドマーカーネオ","わかばシューター","もみじシューター",
  "シャープマーカー","シャープマーカーネオ","シャープマーカーGECK","スプラシューター",
  "スプラシューターコラボ","スプラシューター煌","プロモデラーMG","プロモデラーRG",
  "プロモデラー彩","52ガロン","52ガロンデコ","96ガロン","96ガロンデコ","96ガロン爪",
  "N-ZAP85","N-ZAP89","スペースシューター","スペースシューターコラボ","プライムシューター",
  "プライムシューターコラボ","プライムシューターFRZN","ジェットスイーパー",
  "ジェットスイーパーカスタム","ジェットスイーパーCOBR","スペースシューター","スペースシューターコラボ","L3リールガン","L3リールガンD",
  "L3リールガン箔","H3リールガン","H3リールガンD","H3リールガンSNAK","ボトルガイザー","ボトルガイザーフォイル",
  "ノヴァブラスター","ノヴァブラスターネオ","ホットブラスター","ホットブラスターカスタム",
  "ホットブラスター艶","ロングブラスター","ロングブラスターカスタム","クラッシュブラスター",
  "クラッシュブラスターネオ","ラピッドブラスター","ラピッドブラスターデコ","Rブラスターエリート",
  "Rブラスターエリートデコ","RブラスターエリートWNTR","S-BLAST92","S-BLAST91","カーボンローラー",
  "カーボンローラーデコ","カーボンローラーANGL","スプラローラー","スプラローラーコラボ",
  "ダイナモローラー","ダイナモローラーテスラ","ダイナモローラー冥","ヴァリアブルローラー",
  "ヴァリアブルローラーフォイル","ワイドローラー","ワイドローラーコラボ","ワイドローラー惑",
  "パブロ","パブロ・ヒュー","ホクサイ","ホクサイ・ヒュー","ホクサイ彗","フィンセント","フィンセント・ヒュー",
  "フィンセントBRNZ","スクイックリンα","スクイックリンβ","スプラチャージャー",
  "スプラチャージャーコラボ","スプラチャージャーFRST","スプラスコープ","スプラスコープコラボ",
  "スプラスコープFRST","リッター4k","リッター4kカスタム","4kスコープ","4kスコープカスタム",
  "14式竹筒銃・甲","14式竹筒銃・乙","ソイチューバー","ソイチューバーカスタム","R-PEN/5H",
  "R-PEN/5B","バケットスロッシャー","バケットスロッシャーデコ","ヒッセン","ヒッセン・ヒュー",
  "ヒッセンASH","スクリュースロッシャー","スクリュースロッシャーネオ","オーバーフロッシャー",
  "オーバーフロッシャーデコ","エクスプロッシャー","エクスプロッシャーカスタム","モップリン",
  "モップリンD","モップリン角","スプラスピナー","スプラスピナーコラボ","スプラスピナーPYTN",
  "バレルスピナー","バレルスピナーデコ","ハイドラント","ハイドラントカスタム","ハイドラント圧",
  "クーゲルシュライバー","クーゲルシュライバー・ヒュー","ノーチラス47","ノーチラス79","イグザミナ－",
  "イグザミナー・ヒュー","スパッタリー","スパッタリー・ヒュー","スパッタリーOWL","スプラマニューバー","スプラマニューバーコラボ","スプラマニューバー耀",
  "ケルビン525","ケルビン525デコ","デュアルスイーパー","デュアルスイーパーカスタム","デュアルスイーパー蹄","クアッドホッパーブラック","クアッドホッパーホワイト","ガエンFF","ガエンFFカスタム",
  "パラシェルター","パラシェルターソレーラ","キャンピングシェルター","キャンピングシェルターソレーラ","キャンピングシェルターCREM","スパイガジェット","スパイガジェットソレーラ","スパイガジェット繚","24式張替傘・甲","24式張替傘・乙"
  ,"トライストリンガー","トライストリンガーコラボ",
  "トライストリンガー燈","LACT-450","LAKT-450デコ","LACT-450MILK","フルイドⅤ",
  "フルイドⅤカスタム","ジムワイパー","ジムワイパー・ヒュー","ジムワイパー封",
  "ドライブワイパー","ドライブワイパーデコ","ドライブワイパーRUST","デンタルワイパーミント",
  "デンタルワイパースミ"
];


const pickOne = list => list[Math.floor(Math.random() * list.length)];

function pickMany(list, count) {
  const copy = [...list];
  const result = [];
  for (let i = 0; i < count; i++) {
    const index = Math.floor(Math.random() * copy.length);
    result.push(copy[index]);
    copy.splice(index, 1);
  }
  return result;
}

function rollGacha(fixedRule) {
  return {
    rule: fixedRule ? fixedRule : pickOne(rules),
    stage: pickOne(stages),
    weapons: pickMany(weapons, 4)
  };
}

client.once("ready", () => {
  console.log(`ログイン完了: ${client.user.tag}`);
});

const commands = [
  new SlashCommandBuilder()
    .setName("menu")
    .setDescription("ガチャメニューを表示します")
    .addStringOption(option =>
      option
        .setName("rule")
        .setDescription("ルールを選択（ランダム or 固定）")
        .setRequired(true)
        .addChoices(
          { name: "ランダム", value: "random" },
          { name: "ガチエリア", value: "ガチエリア" },
          { name: "ガチヤグラ", value: "ガチヤグラ" },
          { name: "ガチホコ", value: "ガチホコ" },
          { name: "ガチアサリ", value: "ガチアサリ" }
        )
    )
].map(cmd => cmd.toJSON());

const rest = new REST({ version: "10" }).setToken(config.token);

(async () => {
  try {
    await rest.put(Routes.applicationGuildCommands(config.clientId, config.guildId), { body: commands });
  } catch (err) {
    console.error("コマンド登録エラー:", err);
  }
})();


client.on("interactionCreate", async interaction => {


  if (interaction.isChatInputCommand()) {
    if (interaction.commandName === "menu") {

      await interaction.deferReply(); 

      const channelId = interaction.channel.id;
      const session = getSession(channelId);
      const selectedRule = interaction.options.getString("rule");

      session.fixedRule = selectedRule === "random" ? null : selectedRule;
      session.resultChannelId = channelId;

      const button = new ButtonBuilder()
        .setCustomId("roll_gacha")
        .setLabel("ガチャを回す")
        .setStyle(ButtonStyle.Primary);

      const row = new ActionRowBuilder().addComponents(button);

      return interaction.editReply({
        content: `🎮 ルール設定：**${selectedRule}**\n\n🎰 ガチャを回してください`,
        components: [row]
      });
    }
  }

  if (interaction.isButton()) {

    const channel = interaction.channel;
    const channelId = channel.type === ChannelType.DM
      ? userToChannel[interaction.user.id]
      : channel.id;

    const session = getSession(channelId);


    if (interaction.customId === "reset_gacha") {


      if (session._timer) {
        try { clearInterval(session._timer.intervalId); } catch {}
        try { if (session._timer.message) await session._timer.message.delete().catch(()=>{}); } catch {}
        session._timer = null;
      }

      sessions[channelId] = createEmptySession(channelId);

      const button = new ButtonBuilder()
        .setCustomId("roll_gacha")
        .setLabel("ガチャを回す")
        .setStyle(ButtonStyle.Primary);

      const row = new ActionRowBuilder().addComponents(button);

      try {
        await interaction.update({
          content: "🔄 ガチャをリセットしました！\n\n🎰 1回目からどうぞ！",
          components: [row]
        });
      } catch {
        await interaction.channel.send({
          content: "🔄 ガチャをリセットしました！\n\n🎰 1回目からどうぞ！",
          components: [row]
        });
      }
      return;
    }


if (interaction.customId === "register_match") {

  await interaction.deferReply({ flags: 64 });

  if (!session.firstUser || !session.secondUser || session.lastAllWeapons.length !== 8) {
    return interaction.editReply({
      content: "⚠️ まだ2人分のガチャ結果が揃っていません。"
    });
  }

  const options = session.lastAllWeapons.map(w => ({ label: w, value: w }));

  const selectMenu = new StringSelectMenuBuilder()
    .setCustomId("weapon_select")
    .setPlaceholder("使用した武器を4つ選んでください")
    .addOptions(options)
    .setMinValues(4)
    .setMaxValues(4);

  const confirmButton = new ButtonBuilder()
    .setCustomId("weapon_confirm")
    .setLabel("確定")
    .setStyle(ButtonStyle.Success);

  const resetButton = new ButtonBuilder()
    .setCustomId("reset_weapon")
    .setLabel("選びなおす")
    .setStyle(ButtonStyle.Secondary);

  const row1 = new ActionRowBuilder().addComponents(selectMenu);
  const row2 = new ActionRowBuilder().addComponents(confirmButton, resetButton);

  for (const userId of [session.firstUser.id, session.secondUser.id]) {
    try {
      userToChannel[userId] = session.resultChannelId;
      const u = await client.users.fetch(userId);
      await u.send({
        content: `@${u.username} さん、使用した武器を登録してください。`,
        components: [row1, row2]
      });
    } catch {}
  }

  return interaction.editReply({
    content: "📩 2人のDMに武器登録フォームを送信しました。"
    ,flags:64
  });
}



    if (interaction.customId === "roll_gacha") {

      await interaction.deferReply(); 
      const channelIdForRoll = interaction.channel.type === ChannelType.DM
        ? userToChannel[interaction.user.id]
        : interaction.channel.id;

      const sessionForRoll = getSession(channelIdForRoll);
      if (!sessionForRoll) {
        return interaction.editReply({ content: "セッションが見つかりません。/menu を実行してください。" });
      }

      const user = interaction.user;

      if (!sessionForRoll.firstUser) {

        sessionForRoll.firstUser = {
          id: user.id,
          result: rollGacha(sessionForRoll.fixedRule)
        };

        return interaction.editReply({
          content:
            `🥇 <@${sessionForRoll.firstUser.id}> の結果はこちら！\n\n` +
            `🎮 ルール：${sessionForRoll.firstUser.result.rule}\n` +
            `🌍 ステージ：${sessionForRoll.firstUser.result.stage}\n` +
            `🗡️ 武器（4つ）：\n${sessionForRoll.firstUser.result.weapons.map(w => `・${w}`).join("\n")}`
        });
      }


      if (!sessionForRoll.secondUser) {

        if (sessionForRoll.firstUser.id === user.id) {
          return interaction.editReply({
            content: "⚠️ 既に1回目を回しています。別の人が2回目を回してください。"
          });
        }

        sessionForRoll.secondUser = {
          id: user.id,
          result: rollGacha(sessionForRoll.fixedRule)
        };

        await interaction.editReply({
          content:
            `🥈 <@${sessionForRoll.secondUser.id}> の結果はこちら！\n\n` +
            `🎮 ルール：${sessionForRoll.secondUser.result.rule}\n` +
            `🌍 ステージ：${sessionForRoll.secondUser.result.stage}\n` +
            `🗡️ 武器（4つ）：\n${sessionForRoll.secondUser.result.weapons.map(w => `・${w}`).join("\n")}`
        });

        sessionForRoll.lastAllWeapons = [
          ...sessionForRoll.firstUser.result.weapons,
          ...sessionForRoll.secondUser.result.weapons
        ];

        const resetButton = new ButtonBuilder()
          .setCustomId("reset_gacha")
          .setLabel("リセットする")
          .setStyle(ButtonStyle.Danger);

        const registerButton = new ButtonBuilder()
          .setCustomId("register_match")
          .setLabel("ブキ登録")
          .setStyle(ButtonStyle.Primary);

        const summaryContent =
          `🎉 **2人分のまとめ結果はこちら！**\n\n` +
          `🥇 <@${sessionForRoll.firstUser.id}> の結果\n` +
          `🎮 ルール：${sessionForRoll.firstUser.result.rule}\n` +
          `🌍 ステージ：${sessionForRoll.firstUser.result.stage}\n\n` +
          `🥈 <@${sessionForRoll.secondUser.id}> の結果\n` +
          `🎮 ルール：${sessionForRoll.secondUser.result.rule}\n` +
          `🌍 ステージ：${sessionForRoll.secondUser.result.stage}\n\n` +
          `🗡️ **使用する武器（合計8つ）**\n` +
          `${sessionForRoll.lastAllWeapons.map(w => `・${w}`).join("\n")}`;

        const summaryMsg = await interaction.channel.send({
          content: summaryContent,
          components: [new ActionRowBuilder().addComponents(resetButton, registerButton)]
        });


        if (sessionForRoll._timer) {
          try { clearInterval(sessionForRoll._timer.intervalId); } catch {}
          try { if (sessionForRoll._timer.message) await sessionForRoll._timer.message.delete().catch(()=>{}); } catch {}
          sessionForRoll._timer = null;
        }

        const TIMER_SECONDS = 180;
        let remaining = TIMER_SECONDS;

        const pad = n => String(n).padStart(2, "0");
        const formatTime = sec => `${pad(Math.floor(sec / 60))}:${pad(sec % 60)}`;

        let timerMsg = await interaction.channel.send({
          content: `⏱️ 残り時間: **${formatTime(remaining)}**`
        });

        sessionForRoll._timer = {
          intervalId: null,
          message: timerMsg
        };

        sessionForRoll._timer.intervalId = setInterval(async () => {
          remaining -= 1;

          if (remaining <= 0) {
            try {
              await timerMsg.edit({ content: `⏱️ 残り時間: **00:00** — 試合を開始してください！` });
            } catch {}
            clearInterval(sessionForRoll._timer.intervalId);
            sessionForRoll._timer = null;
            return;
          }

          try {
            await timerMsg.edit({
              content: `⏱️ 残り時間: **${formatTime(remaining)}**`
            });
          } catch {}

        }, 1000);

        return;
      }

      return interaction.editReply({
        content: "⚠️ すでに2人分の結果が出ています。\nリセットしてやり直してください。"
      });
    }


    if (interaction.customId === "weapon_confirm") {
      const mappedChannelId = userToChannel[interaction.user.id];
      if (!mappedChannelId) {
        return interaction.reply({ content: "セッションが見つかりません。", ephemeral: true });
      }

      const sessionForUser = getSession(mappedChannelId);

      if (interaction.user.id === sessionForUser.firstUser.id && !sessionForUser.firstUserSelected)
        return interaction.reply({ content: "⚠️ 武器が選択されていません。", ephemeral: true });

      if (interaction.user.id === sessionForUser.secondUser.id && !sessionForUser.secondUserSelected)
        return interaction.reply({ content: "⚠️ 武器が選択されていません。", ephemeral: true });

      await interaction.reply({ content: "✅ 武器を登録しました！", ephemeral: true });

      if (sessionForUser.firstUserSelected && sessionForUser.secondUserSelected) {
        await sendFinalTeamResult(mappedChannelId);
      }

      return;
    }

    if (interaction.customId === "reset_weapon") {

      const mappedChannelId = userToChannel[interaction.user.id];
      if (!mappedChannelId) {
        return interaction.reply({ content: "セッションが見つかりません。", ephemeral: true });
      }

      const sessionForUser = getSession(mappedChannelId);

      if (interaction.user.id === sessionForUser.firstUser.id)
        sessionForUser.firstUserSelected = null;
      else if (interaction.user.id === sessionForUser.secondUser.id)
        sessionForUser.secondUserSelected = null;
      else
        return interaction.reply({ content: "このセッションの参加者ではありません。", ephemeral: true });

      const options = sessionForUser.lastAllWeapons.map(w => ({ label: w, value: w }));

      const selectMenu = new StringSelectMenuBuilder()
        .setCustomId("weapon_select")
        .setPlaceholder("使用した武器を4つ選んでください")
        .addOptions(options)
        .setMinValues(4)
        .setMaxValues(4);

      const confirmButton = new ButtonBuilder()
        .setCustomId("weapon_confirm")
        .setLabel("確定")
        .setStyle(ButtonStyle.Success);

      const resetButton = new ButtonBuilder()
        .setCustomId("reset_weapon")
        .setLabel("選びなおす")
        .setStyle(ButtonStyle.Secondary);

      try {
        await interaction.user.send({
          content: "🔄 武器を選びなおしてください。",
          components: [
            new ActionRowBuilder().addComponents(selectMenu),
            new ActionRowBuilder().addComponents(confirmButton, resetButton)
          ]
        });
      } catch {
        return interaction.reply({ content: "DM に送信できませんでした。", ephemeral: true });
      }

      return interaction.reply({ content: "選びなおし用のフォームを DM に送信しました。", ephemeral: true });
    }
  }


  if (interaction.isStringSelectMenu() && interaction.customId === "weapon_select") {

    const mappedChannelId = userToChannel[interaction.user.id];
    if (!mappedChannelId) {
      return interaction.reply({ content: "セッションが見つかりません。", ephemeral: true });
    }

    const sessionForUser = getSession(mappedChannelId);

    if (interaction.user.id === sessionForUser.firstUser.id)
      sessionForUser.firstUserSelected = interaction.values;
    else if (interaction.user.id === sessionForUser.secondUser.id)
      sessionForUser.secondUserSelected = interaction.values;
    else
      return interaction.reply({ content: "このセッションの参加者ではありません。", ephemeral: true });

    return interaction.reply({
      content:
        `選択中の武器：\n${interaction.values.map(v => `・${v}`).join("\n")}\n\n` +
        "「確定」ボタンを押して登録してください。",
      ephemeral: true
    });
  }
});


async function sendFinalTeamResult(channelId) {
  const session = getSession(channelId);
  if (!session) return;

  const channel = await client.channels.fetch(session.resultChannelId).catch(() => null);
  if (!channel) return;

  const all = session.lastAllWeapons;
  const user1Used = session.firstUserSelected || [];
  const user2Used = session.secondUserSelected || [];

  const user1Team = all.filter(w => !user1Used.includes(w));
  const user2Team = all.filter(w => !user2Used.includes(w));

  await channel.send(
    `🎮 **次のルール・ステージはこちら！**\n` +
      `📝 ルール：${session.secondUser.result.rule}\n` +
      `🌍 ステージ：${session.secondUser.result.stage}\n\n` +
      `🥇 **<@${session.firstUser.id}> チームの編成**\n` +
      `${user1Team.map(w => `・${w}`).join("\n")}\n\n` +
      `🥈 **<@${session.secondUser.id}> チームの編成**\n` +
      `${user2Team.map(w => `・${w}`).join("\n")}`
  );

  sessions[channelId] = createEmptySession(channelId);
  if (session.firstUser) delete userToChannel[session.firstUser.id];
  if (session.secondUser) delete userToChannel[session.secondUser.id];
}

client.login(config.token);
