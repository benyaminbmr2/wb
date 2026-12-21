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
  "#2LGUCUYQC",
  "#8CQYYLVP",
  "#G0Q80CR9",
  "#2YU9YPQUL",
  "#GPV82J",
  "#2Y92YL0J8",
  "#2R8YR9R0Q",
  "#22UJJP9PC",
  "#2G0Q2VPRV",
  "#L0UJG2J9",
  "#VVJCY9J",
  "#PR8C9JRL",
  "#LGV0CCRR",
  "#2LLJPCUJ2",
  "#C09PYRPQ",
  "#2L90VC9L0",
  "#YGUCR8GG",
  "#89R889VG",
  "#9PR2L8C",
  "#YGR9P89",
  "#C9YVPLL9",
  "#C2QQR0QC",
  "#RYPU0G2C",
  "#2GVLJYRUY",
  "#2VRJ02Y9",
  "#29LJ8PG8G",
  "#20UYV9GCR",
  "#2QQL0YLGV",
  "#V2Y8YVLC",
  "#2UC9VGLP",
  "#2Q2GLGVY2",
  "#2QQ0GYY0R",
  "#2YUV0JJJ9",
  "#98UY220C",
  "#2QLRG88VC",
  "#YRPJ280Y",
  "#29CL0VGLJ",
  "#2G00RLYGP",
  "#VG0VUVYP",
  "#2QGC08CPP",
  "#29098JCLQ",
  "#QLVR0LCC",
  "#2LVQVRVCC",
  "#2QRLG0PJ8",
  "#2QJVV02PQ",
  "#2YR29GJ80",
  "#QJQY0GUR",
  "#2G80Q2GLP",
  "#2YUUJLVYY",
  "#CVPU820Y",
  "#GGY8PQY8",
  "#2PUVJUULP",
  "#2G9R8JVL0",
  "#2QGYYJPC2",
  "#RCLC09RQ",
  "#299RLRG9C",
  "#2G2RCYGJQ",
  "#2LVGCCVQV",
  "#YJRCGJ9Y",
  "#2LY2Y9Q9C",
  "#2LPYVVL2U",
  "#2R92JRYYR",
  "#GLU8LPVJ",
  "#YJ9JCQVC",
  "#29CC2QU9Y",
  "#2QYPU299U",
  "#2JQPGRPVC",
  "#2PRJVJJRQ",
  "#2QLLG0PPU",
  "#29VPJGUGV",
  "#2GRV9CRJL",
  "#2GRRQQL8U",
  "#2RY8QP2R2",
  "#2Y80G8GPY",
  "#2JJQU0UU9",
  "#2G8L89QV8",
  "#2G92RVGGV",
  "#2QR9CUQ8Y",
  "#2LY98PYYQ",
  "#2G82CPJRY",
  "#2GQ9Q9Q0Y",
  "#99QQ8LP9",
  "#2U2U88CYG",
  "#2GPJ2QG9Q",
  "#2YU222P09",
  "#29YUJRLPL",
  "#LG0YPJP9",
  "#2L280UGGU",
  "#2GPPQP802",
  "#2C20892LG",
  "#2QUU222GC",
  "#2R9QPP9YR",
  "#22G009PYQ",
  "#2R2CCG0PL",
  "#2R90CG90G",
  "#2QGG08G09",
  "#2PPYCJPVY",
  "#JPPC8Q2Q",
  "#2QJJ0PGQL"


]

async function updateClans() {
  try {

    const clans = [];

    for (const tag of clanTags) {

  console.log("Loading clan:", tag);

  const cleanTag = tag.replace(/^#/, "");

  const response = await axios.get(
    `${API_BASE}/clans/${encodeURIComponent("#" + cleanTag)}`,
    {
      headers: {
        Authorization: `Bearer ${TOKEN}`
      }
    }
  );
        {
          headers: {
            Authorization: `Bearer ${TOKEN}`
          }
        }
    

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

  heroes: (playerResponse.data.heroes || []).map(h => ({ name: h.name, level: h.level })),
  troops: (playerResponse.data.troops || []).map(t => ({ name: t.name, level: t.level })),
  spells: (playerResponse.data.spells || []).map(s => ({ name: s.name, level: s.level })),
  heroEquipment: (playerResponse.data.heroEquipment || []).map(e => ({ name: e.name, level: e.level }))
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

      let war = null;
      try {
        const warResponse = await axios.get(
          `${API_BASE}/clans/${encodeURIComponent("#" + cleanTag)}/currentwar`,
          { headers: { Authorization: `Bearer ${TOKEN}` } }
        );
        const w = warResponse.data;
        if (w && w.state && w.state !== "notInWar" && w.opponent) {
          war = {
            state: w.state,
            teamSize: w.teamSize,
            startTime: w.startTime,
            endTime: w.endTime,
            clanStars: w.clan?.stars || 0,
            clanDestruction: w.clan?.destructionPercentage || 0,
            opponent: {
              name: w.opponent.name,
              tag: w.opponent.tag,
              level: w.opponent.clanLevel,
              logo: w.opponent.badgeUrls?.large || w.opponent.badgeUrls?.medium || "",
              stars: w.opponent.stars || 0,
              destruction: w.opponent.destructionPercentage || 0
            }
          };
        }
      } catch (err) {
        console.log("War not available:", tag);
      }

      clans.push({
        war: war,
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
}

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
    JSON.stringify(allPlayers)
);

fs.writeFileSync(
    "topplayers.json",
    JSON.stringify(allPlayers.slice(0, 100))
);

fs.writeFileSync(
  "clans.json",
  JSON.stringify(clans)
);

fs.writeFileSync(
  "clans-lite.json",
  JSON.stringify(clans.map(clan => ({
    name: clan.name,
    tag: clan.tag,
    level: clan.level,
    members: clan.members,
    points: clan.points,
    warWins: clan.warWins,
    donations: clan.donations,
    donations24h: clan.donations24h || 0,
    logo: clan.logo,
    leader: clan.leader
  })))
);

fs.mkdirSync("clans-detail", { recursive: true });

const playerIndex = {};

clans.forEach(clan => {
    const clanTag = clan.tag.replace("#", "");
    fs.writeFileSync(
        "clans-detail/" + clanTag + ".json",
        JSON.stringify({
            name: clan.name,
            tag: clan.tag,
            logo: clan.logo,
            membersData: clan.membersData.map(member => ({
                name: member.name,
                tag: member.tag,
                role: member.role,
                townHall: member.townHall,
                trophies: member.trophies,
                donations: member.donations,
                expLevel: member.expLevel,
                heroes: (member.heroes || []).map(x => [x.name, x.level]),
                troops: (member.troops || []).map(x => [x.name, x.level]),
                spells: (member.spells || []).map(x => [x.name, x.level]),
                heroEquipment: member.heroEquipment
            }))
        })
    );
    clan.membersData.forEach(member => {
        playerIndex[member.tag.replace("#", "")] = clanTag;
    });
});

const searchClans = [...new Set(allPlayers.map(player => player.clanName))];

fs.writeFileSync(
    "player-search.json",
    JSON.stringify({
        clans: searchClans,
        players: allPlayers.map(player => [
            player.name,
            player.tag,
            player.townHall,
            player.trophies,
            searchClans.indexOf(player.clanName)
        ])
    })
);

fs.writeFileSync(
    "player-index.json",
    JSON.stringify(playerIndex)
);

fs.writeFileSync(
  "clans-members-lite.json",
  JSON.stringify(clans.map(clan => ({
    name: clan.name,
    tag: clan.tag,
    description: clan.description,
    level: clan.level,
    members: clan.members,
    points: clan.points,
    warWins: clan.warWins,
    donations: clan.donations,
    donations24h: clan.donations24h || 0,
    logo: clan.logo,
    leader: clan.leader,
    war: clan.war || null,
    membersData: clan.membersData.map(member => ({
      name: member.name,
      tag: member.tag,
      role: member.role,
      townHall: member.townHall,
      trophies: member.trophies,
      donations: member.donations,
      donations24h: member.donations24h || 0,
      expLevel: member.expLevel
    }))
  })))
);

fs.writeFileSync(
  "daily-lite.json",
  JSON.stringify({
    lastReset: dailyData.lastReset,
    players: Object.fromEntries(
      Object.values(dailyData.players)
        .sort((a, b) => (b.donations24h || 0) - (a.donations24h || 0))
        .slice(0, 10)
        .map((player, index) => [index, {
          name: player.name,
          donations24h: player.donations24h || 0
        }])
    )
  })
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
