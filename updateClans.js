const axios = require("axios");
const fs = require("fs");

// Token: from env var (GitHub Actions) or local token.json (gitignored)
function getApiToken() {
  if (process.env.COC_API_TOKEN) return process.env.COC_API_TOKEN;
  if (fs.existsSync("token.json")) {
    return JSON.parse(fs.readFileSync("token.json", "utf8")).token;
  }
  console.error("API token not found. Set COC_API_TOKEN env var or create token.json: {\"token\":\"...\"}");
  process.exit(1);
}
const TOKEN = getApiToken();

// API base: RoyaleAPI proxy by default (works from any IP, incl. GitHub Actions)
// Whitelist proxy IP 45.79.218.79 in developer.clashofclans.com
// Override locally with: COC_API_BASE=https://api.clashofclans.com/v1 node updateClans.js
const API_BASE = process.env.COC_API_BASE || "https://cocproxy.royaleapi.dev/v1";
const dailyFile = "dailyDonations.json";
const championsFile = "champions.json";
const historyFile = "donationHistory.json";
let dailyData = {
  lastReset: Date.now(),
  players: {}
};

if(fs.existsSync(dailyFile)){
  dailyData = JSON.parse(
    fs.readFileSync(dailyFile,"utf8")
  );
}

const clanTags = [
  "#8CQYYLVP",
"#2LRGVCJCP",
"#G0Q80CR9",
"#2YU9YPQUL",
"#2Y92YL0J8",
"#828CQLV",
"#2R8YR9R0Q",
"#22UJJP9PC",
"#2G0Q2VPRV",
"#2LCLCG9J2",
"#PR8C9JRL",
"#L0UJG2J9",
"#P98QRCYL",
"#2QLPR92LC",
"#L9VP28R0",
"#PCP0CQJG",
"#2YL8YPG8L",
"#29L20PJVU",
"#2L90VC9L0",
"#C09PYRPQ",
"#2JLCGR00Y",
"#8P2QG08P",
"#YGUCR8GG",
"#89R889VG",
"#2Q9VVV0LR",
"#9PR2L8C",
"#YGR9P89",
"#2YC9YPLLJ",
"#RYPU0G2C",
"#2RCPLPLCP",
"#2GVLJYRUY",
"#2VRJ02Y9",
"#29LJ8PG8G",
"#20UYV9GCR",
"#2QQL0YLGV",
"#2UC9VGLP",
"#V2Y8YVLC",
"#2Q2GLGVY2",
"#2YUV0JJJ9",
"#2QLRG88VC",
"#YRPJ280Y",
"#98UY220C",
"#JVVRLG0",
"#PVCLGR82",
"#VG0VUVYP",
"#P9LJC89Y",
"#2YR29GJ80",
"#QJQY0GUR",
"#2YGGJJL9C",
"#UL8R2Q"

]

async function updateClans() {
  try {

    const clans = [];

    for (const tag of clanTags) {

      console.log("Loading clan:", tag);

      const response = await axios.get(
        `${API_BASE}/clans/%23${tag}`,
        {
          headers: {
            Authorization: `Bearer ${TOKEN}`
          }
        }
      );

      let totalDonations = 0;
      let membersData = [];

      for (const member of response.data.memberList) {

        const playerTag = member.tag.replace("#", "");

        try {

          const playerResponse = await axios.get(
            `${API_BASE}/players/%23${playerTag}`,
            {
              headers: {
                Authorization: `Bearer ${TOKEN}`
              }
            }
          );
          const currentDonations =
playerResponse.data.donations || 0;

const playerTagFull =
playerResponse.data.tag;
console.log("Saving player:", playerResponse.data.name);
if(!dailyData.players[playerTagFull]){

  dailyData.players[playerTagFull] = {
    name: playerResponse.data.name,
    startDonations: currentDonations,
    currentDonations: currentDonations,
    donations24h: 0
  };

}else{

  dailyData.players[playerTagFull].currentDonations =
  currentDonations;

  dailyData.players[playerTagFull].donations24h =
  currentDonations -
  dailyData.players[playerTagFull].startDonations;

}

          totalDonations += playerResponse.data.donations || 0;
          membersData.push({
  name: playerResponse.data.name,
  tag: playerResponse.data.tag,
 clanName: response.data.name,
clanLogo: response.data.badgeUrls.large,
  donations24h:
dailyData.players[playerTagFull]
?.donations24h || 0,
  
  role: member.role,
  townHall: playerResponse.data.townHallLevel,
  trophies: playerResponse.data.trophies,
  donations: playerResponse.data.donations || 0,
  expLevel: playerResponse.data.expLevel,

  heroes: playerResponse.data.heroes || [],
  troops: playerResponse.data.troops || [],
  spells: playerResponse.data.spells || [],
  heroEquipment: playerResponse.data.heroEquipment || []
});


          await new Promise(resolve => setTimeout(resolve, 300));

        } catch (err) {

          console.log("Player not found:", playerTag);

        }

      }

      const leader = response.data.memberList.find(
        member => member.role === "leader"
      );
      const clanDonations24h =
membersData.reduce(
  (sum, player) =>
  sum + (player.donations24h || 0),
  0
);

      clans.push({
        name: response.data.name,
        tag: response.data.tag,
        description: response.data.description,
        level: response.data.clanLevel,
        members: response.data.members,
        points: response.data.clanPoints,
        warWins: response.data.warWins,
        logo: response.data.badgeUrls.large,
        donations: totalDonations,
        leader: leader ? leader.name : "Unknown",
        membersData: membersData,
        donations24h: clanDonations24h,
        
      });

    }
    

    clans.sort((a, b) => b.donations - a.donations);

if(
  Date.now() - dailyData.lastReset
  >= 24 * 60 * 60 * 1000
){
let champion = null;

Object.values(
    dailyData.players
).forEach(player=>{

    if(
        !champion ||
        player.donations24h >
        champion.donations24h
    ){
        champion = player;
    }

});
let champions = [];

if(fs.existsSync(championsFile)){

    champions = JSON.parse(
        fs.readFileSync(
            championsFile,
            "utf8"
        )
    );

}

champions.unshift({

    date:
    new Date()
    .toISOString()
    .split("T")[0],

    name:
    champion?.name || "Unknown",

    donations:
    champion?.donations24h || 0

});

champions = champions.slice(0,30);

fs.writeFileSync(
    championsFile,
    JSON.stringify(
        champions,
        null,
        2
    )
);
  dailyData.lastReset = Date.now();

  Object.keys(dailyData.players)
  .forEach(tag=>{
dailyData.players[tag].startDonations =
dailyData.players[tag].currentDonations;
    dailyData.players[tag].donations24h = 0;

  });
  let allPlayers = [];

clans.forEach(clan => {

    clan.membersData.forEach(player => {

        allPlayers.push({

            name: player.name,
            tag: player.tag,

            townHall: player.townHall,

            trophies: player.trophies,

            donations: player.donations,

            clanName: clan.name,

            clanTag: clan.tag,

            clanLogo: clan.logo

        });

    });

});

allPlayers.sort(
(a,b) => b.trophies - a.trophies
);

fs.writeFileSync(
    "players.json",
    JSON.stringify(
        allPlayers,
        null,
        2
    )
);

}

fs.writeFileSync(
  "clans.json",
  JSON.stringify(clans, null, 2)
);

fs.writeFileSync(
  dailyFile,
  JSON.stringify(dailyData, null, 2)
);
let history = {};

if(fs.existsSync(historyFile)){
    history = JSON.parse(
        fs.readFileSync(historyFile,"utf8")
    );
}

const today =
new Date().toISOString().split("T")[0];

clans.forEach(clan=>{

    if(!history[clan.tag]){
        history[clan.tag] = [];
    }

    history[clan.tag].push({
        date: today,
        donations: clan.donations
    });

    history[clan.tag] =
    history[clan.tag].slice(-30);

});

fs.writeFileSync(
    historyFile,
    JSON.stringify(history,null,2)
);
console.log("clans.json updated successfully");

  } catch (error) {

    console.log("Status:", error.response?.status);
    console.log("URL:", error.config?.url);
    console.log(error.message);
    if (error.response?.status === 403) {
      console.log("\n403 = token invalid OR caller IP not whitelisted.");
      console.log("For GitHub Actions/local runs via proxy, whitelist 45.79.218.79 in developer.clashofclans.com");
      process.exit(1);
    }

  }
}

updateClans();