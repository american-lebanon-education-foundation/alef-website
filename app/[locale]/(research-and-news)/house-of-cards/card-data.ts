export type HouseCardStatus = "deceased" | "apprehended";

export type HouseCardSection = {
    title: string;
    content: string[];
};

export type HouseCard = {
    id: string;
    name: string;
    tag: string;
    role: string;
    image: string;
    suit: string;
    rank: string;
    summary: string;
    quote: string;
    sections: HouseCardSection[];
    status?: HouseCardStatus;
};

export const CARD_DATA: HouseCard[] = [
    // --- ACE ---
    {
        id: "michel-aoun",
        name: "Michel Aoun",
        tag: "SECTARIAN ALLIANCES & COLLAPSE",
        role: "Former President of Lebanon",
        image: "/houseOfCards/aceOfClubs.webp",
        suit: "Clubs",
        rank: "Ace",
        summary: "Ex-Army Commander and Civil War faction leader whose presidency ended in economic ruin, political deadlock, and the Beirut port disaster. Judicial probes and media reporting say he tolerated graft among loyalists and deflected blame while his family faced corruption allegations. On December 21, 2026, Judge Tarek Bitar referred Aoun to Parliament to consider prosecution before the Supreme Council for the Trial of Presidents and Ministers.",
        quote: "Reformist branding, collapsed institutions",
        sections: [
            {
                title: "PERVASIVE CORRUPTION ALLEGATIONS",
                content: [
                    "Allegedly diverted public funds abroad via family accounts since the 1980s, amid judicial scrutiny that has not produced a final conviction.",
                    "Son-in-law Gebran Bassil, sanctioned by OFAC for alleged corruption, reportedly leveraged Aoun patronage for ministry control and alleged enrichment.",
                    "Accused of shielding graft among loyalists to lock in sectarian loyalty."
                ]
            },
            {
                title: "HEZBOLLAH ALLIANCE & POLITICAL OBSTRUCTION",
                content: [
                    "Aligned with Hezbollah during his presidency, reportedly facilitating its dominance and hindering judicial action against the party.",
                    "The Free Patriotic Movement is allegedly implicated in shielding Hezbollah illicit economic activity."
                ]
            },
            {
                title: "BETRAYED PROMISES & FOREIGN ALLIANCES",
                content: [
                    "The Hezbollah alliance and support for the Assad regime reportedly isolated Lebanon and entrenched Iranian influence.",
                    "Mass protests in 2019 blamed Aoun and his policy reversals for record poverty, inequality, and infrastructural collapse."
                ]
            },
            {
                title: "PORT BLAST REFERRAL & LEGACY OF PARALYSIS",
                content: [
                    "Oversaw the period of economic collapse and the Beirut port explosion.",
                    "On December 21, 2026, Judge Tarek Bitar formally referred Michel Aoun to Parliament over the Beirut Port explosion case.",
                    "Left a fractured state with ongoing corruption and negligence investigations and no final conviction."
                ]
            }
        ]
    },
    {
        id: "naim-qassem",
        name: "Naim Qassem",
        tag: "TERROR STRATEGIST & IRAN'S PROXY BOSS",
        role: "Hezbollah Secretary-General",
        image: "/houseOfCards/aceOfDiamonds.webp",
        suit: "Diamonds",
        rank: "Ace",
        summary: "Former Deputy Secretary-General (1991 to 2024). US-designated terrorist leader and Hezbollah strategic chief, Qassem fused militant command with public threats against Lebanese disarmament. As Nasrallah successor he deepens Iran reach, rejects compromise, and threatens civil war while targeting US and Israeli interests.",
        quote: "Iran command over Lebanon future",
        sections: [
            {
                title: "MILITARY-CLERICAL MASTERMIND",
                content: [
                    "Co-founded Hezbollah in 1982 after the Israeli invasion and became its most influential strategist.",
                    "Oversaw election campaigns, Iranian funding networks, and operational policy.",
                    "Merged militant and political spheres to block disarmament and reforms.",
                    "Rejects any separation between Hezbollah political front and armed wing."
                ]
            },
            {
                title: "DESIGNATED TERROR THREATS & SANCTIONS",
                content: [
                    "Sanctioned by US Treasury as a Specially Designated Global Terrorist (SDGT).",
                    "Linked by US intelligence to support for attacks that killed hundreds of Americans, including the 1983 Beirut Marine barracks bombing."
                ]
            },
            {
                title: "REGIONAL NETWORKS & IRANIAN INFLUENCE",
                content: [
                    "Acts as Tehran key conduit, deferring to the Iranian Supreme Leader in strategic council decisions.",
                    "Increased Hezbollah alignment with Iran IRGC-Qods Force, extending proxy threats against Israel, Saudi Arabia, and US assets.",
                    "Reportedly relocated to Tehran in late 2024 after leadership assassinations. That move was reported by anonymous sources and never officially confirmed."
                ]
            },
            {
                title: "US POLICY & LEBANON CRISIS",
                content: [
                    "Qassem open threats of no life in Lebanon if Hezbollah is disarmed are widely read as veiled civil war warnings.",
                    "Accused of obstructing UN and US efforts to enforce Resolution 1701 and isolate Iranian proxies.",
                    "US agencies connect him to organizational money laundering and narco-financing worldwide."
                ]
            }
        ]
    },
    {
        id: "nabih-berri",
        name: "Nabih Berri",
        tag: "THE UNTOUCHABLE",
        role: "Speaker of Parliament",
        image: "/houseOfCards/aceOfSpades.webp",
        suit: "Spades",
        rank: "Ace",
        summary: "The longest-serving parliament speaker in the world, holding the gavel since 1992. A master of political maneuvering, Berri controls the legislative agenda and leads the Amal Movement. He is accused of turning parliament into a fortress for the corrupt elite, orchestrating institutional paralysis, and using the Council of the South as a patronage mill.",
        quote: "Nothing moves without the Speaker",
        sections: [
            {
                title: "PARLIAMENTARY CONTROL",
                content: [
                    "Critics accuse him of stalling key reform bills, including capital controls and forensic audit measures.",
                    "Accused of using his power to shut down parliament sessions whenever his political interests are threatened."
                ]
            },
            {
                title: "COUNCIL OF THE SOUTH CORRUPTION",
                content: [
                    "Accused of treating the state-funded Council of the South as a private bank for the Amal Movement.",
                    "Critics say billions of dollars in infrastructure projects were awarded to loyalists with little to show on the ground."
                ]
            },
            {
                title: "BLOCKING JUSTICE",
                content: [
                    "Accused of helping protect MPs and ministers from questioning in the Beirut Port explosion investigation.",
                    "His security police in parliament were filmed attacking protesters during the 2019 uprising."
                ]
            }
        ]
    },
    {
        id: "gebran-bassil",
        name: "Gebran Bassil",
        tag: "DIRTY MONEY & CORRUPTION SAGA",
        role: "Lebanon FPM Leader, MP, Former Minister",
        image: "/houseOfCards/aceOfHearts.webp",
        suit: "Hearts",
        rank: "Ace",
        summary: "FPM leader and former Energy and Telecommunications Minister. Sanctioned by US Treasury OFAC under the Global Magnitsky Act on November 6, 2020 (E.O. 13818, SDN ID 30243) for systemic corruption. His ministerial years sat inside electricity-sector losses estimated at $40B+ across successive governments. No court has convicted him of personally taking the unverified kickback sums previously published on this card.",
        quote: "OFAC Magnitsky corruption designation",
        sections: [
            {
                title: "OFAC GLOBAL MAGNITSKY SANCTION",
                content: [
                    "Sanctioned by OFAC on November 6, 2020 under the Global Magnitsky Act (E.O. 13818, SDN ID 30243) for systemic corruption.",
                    "The Treasury designation is an official US finding of corruption. It is not a criminal conviction in a Lebanese or US court.",
                    "Unverified personal kickback figures previously published on this card are not established by the OFAC release or any court and are withdrawn."
                ]
            },
            {
                title: "ENERGY & TELECOM TENURE",
                content: [
                    "Served as Energy Minister during documented electricity-sector losses estimated at $40B+ across successive governments, not solely his tenure.",
                    "Critics accuse him of presiding over controversial power contracts, including Turkish powership deals, without a court finding that he personally received specific commission sums.",
                    "The World Bank canceled the Bisri Dam loan in September 2020 before construction. No court has found that Bassil personally took a Bisri Dam commission."
                ]
            },
            {
                title: "POLITICAL PATRONAGE",
                content: [
                    "Accused of using Aoun-era patronage to dominate ministries and block accountability.",
                    "Named alongside Salim Jreissati in a 2022 private US civil lawsuit alleging kidnapping and torture. That suit is not an OFAC action and produced no criminal conviction."
                ]
            }
        ]
    },
    // --- KING ---
    {
        id: "riad-salameh",
        name: "Riad Salameh",
        tag: "EMBEZZLEMENT & GLOBAL IMPUNITY",
        role: "Former Central Bank Governor of Lebanon",
        image: "/houseOfCards/kingOfDiamonds.webp",
        suit: "Diamonds",
        rank: "King",
        status: "apprehended",
        summary: "Former Central Bank Governor (1993 to 2023) and Lebanon most notorious financial defendant. Accused and investigated in Lebanon and Europe for allegedly embezzling $330M+ and running a financial engineering scheme that wrecked the pound. Sanctioned by the US, UK, and Canada. Released on reduced bail pending trial. No final criminal conviction.",
        quote: "Thirty years of finance, then the wreckage",
        sections: [
            {
                title: "ACCUSED ARCHITECT OF FINANCIAL RUIN",
                content: [
                    "Accused and investigated in Lebanon and Europe for allegedly embezzling $330M+ in public funds (2002 to 2015) via his brother firm Forry Associates, with proceeds allegedly hidden through shell companies and European real estate.",
                    "Arrested in September 2024 on embezzlement charges. In September 2025 Lebanon Indictment Chamber reduced his bail from $20M to $14M, plus 5 billion LBP, after which he was released pending trial.",
                    "Accused of running a Ponzi-style financial engineering scheme to prop up the pound, with losses widely estimated around $70 billion. No final conviction."
                ]
            },
            {
                title: "HEZBOLLAH & POLITICAL ENABLERS",
                content: [
                    "Accused of allowing Hezbollah cash networks to thrive and turning a blind eye to illegal dollar flows and sanctioned exchange houses.",
                    "Accused of enabling systemic corruption with political allies and ignoring bankruptcy warnings for decades."
                ]
            },
            {
                title: "SALAMEH CIRCLE OF IMPUNITY",
                content: [
                    "Raja Salameh (brother): sanctioned and charged in France over the alleged $330M embezzlement and laundering case. No final conviction.",
                    "Nady Salameh (son): sanctioned, properties frozen.",
                    "Marianne Hoayek (assistant): sanctioned for allegedly aiding corruption deals and funneling offshore commissions.",
                    "Anna Kosakova (associate): sanctioned for allegedly laundering Salameh real estate holdings."
                ]
            },
            {
                title: "INTERNATIONAL INVESTIGATIONS, GLOBAL FALLOUT",
                content: [
                    "Under probe in Switzerland, France, Germany, and Luxembourg over alleged laundering of $300M+.",
                    "French and German arrest warrants issued. Sanctioned by the US, UK, and Canada since August 10, 2023 (OFAC SDN ID 44584). Interpol red notice reported.",
                    "A separate V-Invest arrest warrant was reportedly overturned in 2026. He remains a defendant, not a convicted embezzler."
                ]
            }
        ]
    },
    {
        id: "walid-jumblatt",
        name: "Walid Jumblatt",
        tag: "BRIBERY & BETRAYAL",
        role: "Druze Leader",
        image: "/houseOfCards/kingOfSpades.webp",
        suit: "Spades",
        rank: "King",
        summary: "Former head of the Progressive Socialist Party (1977 to 2023). Accused by political rivals and media commentators of moving $500M abroad during Lebanon crisis, with no formal charges or conviction. Critics say he controls Druze areas through patronage and vote-buying, with family wealth tied to feudal networks.",
        quote: "Sectarian patronage and silent deals",
        sections: [
            {
                title: "THE KINGMAKER WHO SWITCHES SIDES",
                content: [
                    "Supported Hezbollah armed resistance, then flipped to calling for disarmament.",
                    "Accused of cutting deals with Syria, Turkey, and Gulf states to keep his Druze fiefdom safe.",
                    "Denied the Lebanese claim to Shebaa Farms, a stance critics call a sacrifice of national sovereignty.",
                    "Accused by political rivals and media commentators of moving $500M abroad during Lebanon crisis (no formal charges or conviction)."
                ]
            },
            {
                title: "INNER CIRCLE",
                content: [
                    "Taymour Jumblatt inherits the party machine, wealth, and a legacy critics say includes misused funds.",
                    "PSP loyalists are accused of vote-buying, public contract abuse, and sectarian favoritism.",
                    "Party allies have been linked in reporting to cover-ups and corruption probes, with influence allegedly protected by family ties."
                ]
            },
            {
                title: "THE PROTECTED WARLORD",
                content: [
                    "Linked by critics and historians to brutal 1980s civil war massacres, yet shielded by amnesty laws. No postwar conviction.",
                    "Resigned as party head but is widely accused of still pulling strings behind the scenes."
                ]
            },
            {
                title: "THE DIVIDED STATE",
                content: [
                    "Druze lands remain torn by rivalries with Arslan, Wahab, and Syrian Druze factions.",
                    "Critics say Jumblatt manipulates those divisions to keep his grip on power."
                ]
            }
        ]
    },
    {
        id: "yassine-jaber",
        name: "Yassine Jaber",
        tag: "BANKING LOBBIES & SHIITE DUO POLITICS",
        role: "Finance Minister of Lebanon",
        image: "/houseOfCards/kingOfClubs.webp",
        suit: "Clubs",
        rank: "King",
        summary: "Sitting Finance Minister of Lebanon, appointed in February 2025. He presents reform programs and talks to international institutions, while critics say he preserves entrenched Amal and banking networks. His record remains defined by unresolved crisis politics and skepticism from citizens and opposition figures. No criminal conviction.",
        quote: "Old allies, old scandals",
        sections: [
            {
                title: "THE POLITICAL BURDEN OF AMAL",
                content: [
                    "Affiliated with the Amal Movement, long accused of corruption and mismanagement in southern Lebanon.",
                    "Protesters in the 2019 uprising destroyed signs at his Tyre office, showing rage at Amal entrenched networks."
                ]
            },
            {
                title: "HEZBOLLAH ALLIANCE & BALANCING ACT",
                content: [
                    "Key figure in the Shiite Duo, aligning politically with Hezbollah in multiple governments.",
                    "Accused of lobbying against Western sanctions on Hezbollah in 2017. That claim is attributed to critics and reporting, not a court finding.",
                    "Advocated in 2025 for the state monopoly on arms.",
                    "Absence from a 2025 Cabinet meeting on disarmament stirred speculation of tension or strategic distancing."
                ]
            },
            {
                title: "REFORM IMAGE VS. PARTY LEGACY",
                content: [
                    "Defends his record as pro-reform, citing banking secrecy amendments and tax evasion crackdowns since 2023.",
                    "Despite those claims, critics still frame him through Amal corruption legacy and Hezbollah proximity.",
                    "Reform proposals face skepticism inside Shia political circles and among foreign observers wary of dual loyalties."
                ]
            },
            {
                title: "BACKLASH OVER 2025 FINANCE MINISTER NOMINATION",
                content: [
                    "Critics labeled him a Hezbollah ally or a banking lobby favorite, claiming he enabled cash economies that benefited political partners. Those are accusations, not convictions."
                ]
            }
        ]
    },
    {
        id: "samir-hanna",
        name: "Samir Hanna",
        tag: "BANKER FRAUDSTER",
        role: "Former Group CEO and Chairman of Bank Audi (Resigned Jan 2026)",
        image: "/houseOfCards/kingOfHearts.webp",
        suit: "Hearts",
        rank: "King",
        summary: "Long-serving Bank Audi chief who resigned in January 2026 and was replaced as chair by Sherine R. Audi. Once hailed as a visionary, he is now central to allegations that Bank Audi colluded in Riad Salameh financial engineering schemes that booked paper profits while the state went bankrupt. Accused of facilitating elite capital flight while depositors were frozen. Hanna has not been convicted.",
        quote: "Bank survival, national ruin",
        sections: [
            {
                title: "THE ENGINEERING OF COLLAPSE",
                content: [
                    "Accused of helping architect Central Bank financial engineering that attracted dollars at unsustainable interest rates.",
                    "Critics say those maneuvers enriched bank shareholders while deepening the sovereign debt crisis."
                ]
            },
            {
                title: "SALAMEH PARTNERSHIP ALLEGATIONS",
                content: [
                    "Bank Audi, under his leadership, was a primary beneficiary of Riad Salameh policies.",
                    "Bank Audi was named in European and Lebanese financial probes linked to the Forry Associates case. Hanna has not been convicted."
                ]
            },
            {
                title: "BLOCKING REFORMS",
                content: [
                    "Part of the banking lobby that fiercely opposed the Lazard recovery plan, protecting bank capital over depositor rights.",
                    "Accused of prioritizing shareholder dividends as the crisis began."
                ]
            }
        ]
    },
    // --- QUEEN ---
    {
        id: "ghada-aoun",
        name: "Ghada Aoun",
        tag: "THE ROGUE PROSECUTOR",
        role: "Former Mount Lebanon Public Prosecutor (Retired March 2025)",
        image: "/houseOfCards/queenOfHearts.webp",
        suit: "Hearts",
        rank: "Queen",
        summary: "Former Mount Lebanon Public Prosecutor who reached mandatory judicial retirement age on March 1, 2025. Known for televised raids on financial institutions. Critics said her investigations were politically motivated witch-hunts targeting opponents of the Free Patriotic Movement. She repeatedly defied dismissal orders, exposing the breakdown of the Lebanese judicial hierarchy. No final conviction is asserted here.",
        quote: "Justice used as a political weapon",
        sections: [
            {
                title: "POLITICIZED RAIDS",
                content: [
                    "Orchestrated dramatic, media-covered raids on the Mecattaf exchange and banks, often accompanied by FPM activists rather than security forces.",
                    "Accused of selectively targeting banks aligned with political rivals while ignoring others.",
                    "Her refusal to step down after dismissal by the Public Prosecutor signaled the collapse of judicial chain of command."
                ]
            },
            {
                title: "JUDICIAL ANARCHY",
                content: [
                    "Dismissed from investigations multiple times by the Higher Judicial Council but refused to comply, breaking locks and entering sealed offices by force.",
                    "Faced more than 20 complaints before the Judicial Inspection Authority, the highest tally reported for a Lebanese judge.",
                    "Legal experts said her actions contributed to paralysis of the judiciary."
                ]
            }
        ]
    },
    {
        id: "jamil-al-sayed",
        name: "Jamil al-Sayed",
        tag: "SPYMASTER",
        role: "Member of Parliament / Former General Security Chief",
        image: "/houseOfCards/queenOfClubs.webp",
        suit: "Clubs",
        rank: "Queen",
        summary: "Former Director General of General Security who built the Syrian-Lebanese security apparatus that dominated postwar Lebanon. Released from detention in the Hariri case for insufficient evidence, he remains the symbol of the police-state era. Sanctioned by US Treasury OFAC on October 28, 2021 under E.O. 13441 (SDN ID 33498) for corruption and for circumventing banking controls to transfer more than $120M abroad. No criminal conviction is asserted beyond that official sanction.",
        quote: "Dossiers that never disappear",
        sections: [
            {
                title: "THE SYRIAN PROCONSUL",
                content: [
                    "Served as a primary enforcer of Syrian hegemony in Lebanon, accused of orchestrating crackdowns on anti-Syrian activists and politicians.",
                    "Reinvented himself as an MP allied with Hezbollah, using parliamentary immunity to attack judicial investigations.",
                    "Accused of maintaining a private intelligence network to blackmail political rivals."
                ]
            },
            {
                title: "OFAC SANCTION & DELAYED JUSTICE",
                content: [
                    "Sanctioned by OFAC on October 28, 2021 under E.O. 13441 (SDN ID 33498) for corruption and transferring more than $120M abroad by circumventing banking controls.",
                    "Detained for four years in connection with the Rafic Hariri assassination. Release was celebrated by Hezbollah as a victory against politicized international justice.",
                    "Accused of threatening judges and journalists who investigate the security sector."
                ]
            }
        ]
    },
    {
        id: "mohammad-haidar",
        name: "Muhammad Haydar (Abu Ali Haidar)",
        tag: "THE GATEKEEPER",
        role: "Senior Hezbollah Military Official / Former MP (2005 to 2009)",
        image: "/houseOfCards/queenOfDiamonds.webp",
        suit: "Diamonds",
        rank: "Queen",
        summary: "This card profiles Muhammad Haydar, known as Abu Ali Haidar: a senior Hezbollah military and Jihad Council official and former MP (2005 to 2009). He is not Labor Minister Dr. Mohammad Haidar, a different man appointed in February 2025. Abu Ali Haidar was designated by US Treasury OFAC as an SDGT on September 10, 2019 (SDN ID 27321). He was targeted in a November 23, 2024 Israeli airstrike in Basta, Beirut. His fate remains publicly disputed.",
        quote: "OFAC designated Hezbollah commander",
        sections: [
            {
                title: "IDENTITY: NOT THE LABOR MINISTER",
                content: [
                    "Muhammad Haydar (Abu Ali Haidar) is a Hezbollah military official and former MP. He is not sitting Labor Minister Dr. Mohammad Haidar.",
                    "Calling him a sitting MP is outdated by 17 years. His parliamentary term ended in 2009.",
                    "All Labor Ministry claims are stripped from this card. The two men must not be merged."
                ]
            },
            {
                title: "OFAC SDGT DESIGNATION",
                content: [
                    "Sanctioned by OFAC as a Specially Designated Global Terrorist on September 10, 2019 (SDN ID 27321).",
                    "Identified in US designation material as a senior Hezbollah military figure tied to the Jihad Council.",
                    "Alleged to have operated inside Hezbollah security structures that critics say shielded the party parallel military apparatus."
                ]
            },
            {
                title: "NOVEMBER 2024 BEIRUT STRIKE",
                content: [
                    "Targeted in a November 23, 2024 Israeli airstrike in Basta, Beirut.",
                    "Public reporting on whether he was killed remains disputed and unconfirmed.",
                    "Until a confirmed status is established, this card treats him as an OFAC-designated Hezbollah commander whose fate after the strike is unresolved."
                ]
            }
        ]
    },

    // --- JACK ---
    {
        id: "amer-bisat",
        name: "Amer Bisat",
        tag: "SITTING ECONOMY MINISTER",
        role: "Minister of Economy and Trade (Appointed Feb 2025)",
        image: "/houseOfCards/jackOfDiamonds.webp",
        suit: "Diamonds",
        rank: "Jack",
        summary: "Sitting Minister of Economy and Trade since February 8, 2025 in Prime Minister Nawaf Salam cabinet. Former BlackRock executive and economist who warned for years about Lebanon collapse. He holds a sitting cabinet post inside the decision-making structure. Public records and regulatory findings do not substantiate corruption allegations tied to the 2020 Eurobond default. He now owns the ministry record, including whether reform talk becomes enforcement.",
        quote: "Sitting Economy Minister since Feb 2025",
        sections: [
            {
                title: "FROM WARNING TO CABINET SEAT",
                content: [
                    "Co-authored the 10 Point Action Plan warning of a lost decade if capital controls were not imposed in 2020.",
                    "Appointed Minister of Economy and Trade on February 8, 2025. He holds a sitting cabinet post and is inside the decision-making structure.",
                    "His earlier warnings about Central Bank financial engineering were dismissed as pessimism until depositors savings evaporated."
                ]
            },
            {
                title: "ACCOUNTABILITY IN OFFICE",
                content: [
                    "As sitting minister he is responsible for trade enforcement, consumer protection, and whether the Salam cabinet delivers more than communiques.",
                    "Online allegations around the 2020 Eurobond default have no evidence from regulatory bodies or investigations, and no criminal charges or sanctions are on record.",
                    "The accountability test is performance in office, not a fabricated exile narrative."
                ]
            }
        ]
    },
    {
        id: "fadi-akiki",
        name: "Fadi Akiki",
        tag: "THE MILITARY INQUISITOR",
        role: "Former Government Commissioner to the Military Court",
        image: "/houseOfCards/jackOfHearts.webp",
        suit: "Hearts",
        rank: "Jack",
        summary: "Former Government Commissioner, the chief prosecutor at the Military Court, replaced in 2025 by Judge Claude Ghanem. He was not the head or president of the Military Court. Accused of weaponizing military justice against activists, protesters, and clerics critical of Hezbollah, while investigations into militia violence such as the Tayyouneh clashes stalled. No final conviction is asserted.",
        quote: "Military court orders over the law",
        sections: [
            {
                title: "TARGETING DISSENT",
                content: [
                    "As chief prosecutor (Government Commissioner) at the Military Court, he infamously detained Archbishop Moussa al-Hajj and confiscated aid, a move widely seen as intimidation of the Church.",
                    "Accused of routinely summoning activists and journalists for insulting the presidency or disturbing the peace, effectively criminalizing speech.",
                    "Criticized by human rights groups for using broad terrorism charges to detain peaceful protesters."
                ]
            },
            {
                title: "SELECTIVE JUSTICE",
                content: [
                    "Accused of stalling investigations into the killing of UNIFIL peacekeepers to protect Hezbollah-linked suspects.",
                    "His tenure cemented the Military Court reputation as a tool of political repression rather than national security.",
                    "Replaced in 2025 by Judge Claude Ghanem as Government Commissioner."
                ]
            }
        ]
    },
    {
        id: "najib-mikati",
        name: "Najib Mikati",
        tag: "THE TEFLON BILLIONAIRE",
        role: "Former Prime Minister / Telecom Mogul",
        image: "/houseOfCards/jackOfSpades.webp",
        suit: "Spades",
        rank: "Jack",
        summary: "Lebanon richest man and perennial Prime Minister. While Tripoli sank into extreme poverty, Mikati wealth soared. Named in the Pandora Papers and under French investigation. Anti-corruption NGOs filed a complaint in April 2024. France National Financial Prosecutor formally opened its probe in September 2025. No conviction.",
        quote: "Business as usual while the country burns",
        sections: [
            {
                title: "GLOBAL INVESTIGATIONS",
                content: [
                    "Following an April 2024 NGO complaint, France National Financial Prosecutor formally opened an investigation in September 2025 for alleged money laundering and illicit enrichment involving offshore assets. No conviction.",
                    "Named in the Pandora Papers for using tax havens to purchase property in Monaco while Lebanon economy collapsed.",
                    "Accused of benefiting from subsidized housing loans meant for the poor to acquire luxury real estate."
                ]
            },
            {
                title: "CONFLICT OF INTEREST",
                content: [
                    "His telecom empire was built on state monopolies awarded during the Syrian occupation era.",
                    "As PM, he was accused of delaying banking reforms to protect the bank-owning political class, including himself."
                ]
            }
        ]
    },

    // --- 10 ---
    {
        id: "alain-bifani",
        name: "Alain Bifani",
        tag: "UNACCOUNTABLE FINANCE CHIEF",
        role: "Former Director General of Finance",
        image: "/houseOfCards/tenOfDiamonds.webp",
        suit: "Diamonds",
        rank: "10",
        summary: "Director General of Finance across roughly two decades that ended in the 2019 to 2020 collapse. He resigned in 2020 and later marketed himself as the official who exposed the banking Ponzi scheme. That late resignation does not erase accountability for the years he sat at the top of the Finance Ministry while debt, subsidies, and opacity piled up. No criminal conviction.",
        quote: "Twenty years inside the Finance Ministry",
        sections: [
            {
                title: "TWO DECADES AT THE TOP",
                content: [
                    "Served as Director General of Finance through the long buildup to default, not as an outside whistleblower discovering the hole after the fact.",
                    "Critics say senior Finance Ministry management, including Bifani, failed to stop the fiscal and monetary practices that bankrupted depositors.",
                    "His 2020 resignation came after the collapse was already irreversible."
                ]
            },
            {
                title: "LATE DISCLOSURE, THIN ACCOUNTABILITY",
                content: [
                    "Helped quantify the roughly $69 billion hole in the 2020 recovery plan, then left office.",
                    "Accused the banking association and parliament of organized denial. That critique does not cancel questions about Finance Ministry stewardship on his watch.",
                    "No criminal charges or conviction. The record is institutional failure at the top of the finance bureaucracy."
                ]
            }
        ]
    },
    {
        id: "ghazi-zeaiter",
        name: "Ghazi Zeaiter",
        tag: "THE FUGITIVE MP",
        role: "MP / Former Minister of Public Works",
        image: "/houseOfCards/tenOfHearts.webp",
        suit: "Hearts",
        rank: "10",
        summary: "Former Public Works Minister and MP accused of negligence in the Beirut Port explosion case. He became the face of parliamentary immunity, refusing questioning and suing judges. On December 21, 2026, Judge Tarek Bitar formally indicted him and recirculated the arrest warrant. No final conviction.",
        quote: "Immunity as a shield against the port probe",
        sections: [
            {
                title: "INDICTED, WARRANT RECIRCULATED",
                content: [
                    "Accused of negligence leading to homicide for failing to remove the ammonium nitrate despite alleged knowledge of its presence.",
                    "Judge Tarek Bitar issued an arrest warrant that he evaded for years under political protection.",
                    "On December 21, 2026, Bitar formally indicted Ghazi Zeaiter and recirculated the arrest warrant in the Beirut Port explosion case."
                ]
            },
            {
                title: "JUDICIAL WARFARE",
                content: [
                    "Along with Ali Hassan Khalil, he filed lawsuits to freeze the port investigation, stalling justice for years.",
                    "Re-elected to parliament in 2022, renewing the immunity critics say protected him from prosecution."
                ]
            }
        ]
    },
    {
        id: "ibrahim-kanaan",
        name: "Ibrahim Kanaan",
        tag: "SCAM AUDITOR",
        role: "Chair of Parliament Finance and Budget Committee",
        image: "/houseOfCards/tenOfSpades.webp",
        suit: "Spades",
        rank: "10",
        summary: "Veteran MP and Chair of Parliament Finance and Budget Committee. Former Free Patriotic Movement MP who resigned from the FPM on August 28, 2024. He spent years auditing budgets that never added up and led the 2020 parliamentary challenge to the government recovery plan, disputing loss figures. Critics say that delay torpedoed the IMF track and let banks liquidate assets while depositors were wiped out. No criminal conviction.",
        quote: "Audit theater while the ship sank",
        sections: [
            {
                title: "THE LOSS DISPUTE",
                content: [
                    "Chaired the committee that claimed official financial loss estimates were exaggerated, aligning with the banking lobby.",
                    "Critics say those actions delayed acknowledgment of bankruptcy and cost the economy billions in lost reserves."
                ]
            },
            {
                title: "POLITICAL COVER",
                content: [
                    "Former Free Patriotic Movement MP (resigned from FPM in August 2024); Chair of Parliament Finance and Budget Committee.",
                    "Accused of providing technocratic cover for political obstruction and of overseeing thousands of illegal public-sector hires before elections."
                ]
            }
        ]
    },
    {
        id: "mohammad-raad",
        name: "Mohammad Raad",
        tag: "THE IRON WALL",
        role: "Head of Loyalty to the Resistance Bloc",
        image: "/houseOfCards/tenOfClubs.webp",
        suit: "Clubs",
        rank: "10",
        summary: "Hezbollah parliamentary bloc chief and the unsmiling face of the party in the legislature. Sanctioned by US Treasury OFAC as an SDGT since July 9, 2019 (SDN ID 26956). He delivered party ultimatums and told opponents who rejected Hezbollah choices to drink sea water. From 2022 to January 2025 his bloc helped keep the presidency vacant. Joseph Aoun was elected on January 9, 2025.",
        quote: "Hezbollah parliamentary iron wall",
        sections: [
            {
                title: "OFAC SDGT & PARLIAMENTARY VETO",
                content: [
                    "Sanctioned by OFAC as an SDGT since July 9, 2019 (SDN ID 26956).",
                    "From 2022 until January 2025, he orchestrated blocking of presidential elections by withdrawing his bloc from sessions to break quorum.",
                    "Accused of ensuring no legislation passes that could threaten the party military or financial autonomy."
                ]
            },
            {
                title: "IDEOLOGICAL ENFORCER",
                content: [
                    "Regularly attacks opponents as traitors or western agents to silence dissent.",
                    "Justifies the parallel economy and illegal weapons as national defense."
                ]
            }
        ]
    },

    // --- 9 ---
    {
        id: "ali-mamluk",
        name: "Ali Mamluk",
        tag: "THE PUPPET MASTER",
        role: "Former Syrian National Security Bureau Chief (Deposed Assad Regime)",
        image: "/houseOfCards/nineOfDiamonds.webp",
        suit: "Diamonds",
        rank: "9",
        summary: "Former Syrian security chief of the Assad regime, which collapsed in December 2024. No longer a sitting Syrian security chief. Indicted in Lebanon for plotting terror attacks with Michel Samaha. Sentenced in absentia to life imprisonment by a French court in May 2024 for war crimes and crimes against humanity. Under US and EU sanctions. Reportedly fled Syria after the regime fell.",
        quote: "Chaos as a tool of control",
        sections: [
            {
                title: "THE SAMAHA-MAMLUK PLOT",
                content: [
                    "Indicted by the Lebanese military tribunal for allegedly smuggling explosives into Lebanon to assassinate religious and political figures.",
                    "The plot was intended to trigger civil war and divert attention from the Syrian uprising."
                ]
            },
            {
                title: "SANCTIONS, FRENCH CONVICTION, FALLEN REGIME",
                content: [
                    "Under US and EU sanctions for human rights abuses in Syria and destabilizing activity in Lebanon.",
                    "Convicted in absentia by a French court in May 2024 and sentenced to life imprisonment for war crimes and crimes against humanity.",
                    "After Assad fell in December 2024, Mamluk ceased to be a sitting Syrian security chief. Past-tense channels to Lebanese allies belonged to the deposed regime, not a current office."
                ]
            }
        ]
    },

    {
        id: "ali-hassan-khalil-9",
        name: "Ali Hassan Khalil",
        tag: "THE FINANCE ENFORCER",
        role: "Former Finance Minister / MP",
        image: "/houseOfCards/nineOfSpades.webp",
        suit: "Spades",
        rank: "9",
        summary: "Nabih Berri political enforcer and Finance Minister from 2014 to 2020. Sanctioned by the US for alleged corruption and material support to Hezbollah. On December 21, 2026, Judge Tarek Bitar formally indicted him and recirculated the arrest warrant in the Beirut Port case. He remains an MP. No final conviction.",
        quote: "Immunity claimed, judge denounced",
        sections: [
            {
                title: "WANTED, INDICTED & SANCTIONED",
                content: [
                    "Judge Tarek Bitar issued an arrest warrant in the Port Blast case. Khalil refused to appear, claiming the judge lacked authority.",
                    "On December 21, 2026, Bitar formally indicted Ali Hassan Khalil and recirculated the existing arrest warrant.",
                    "Sanctioned by the US Treasury for allegedly demanding kickbacks on government contracts and moving money for Hezbollah."
                ]
            },
            {
                title: "FINANCIAL ENGINEERING",
                content: [
                    "Finance Minister from 2014 to 2020. He left office in January 2020 at the start of the collapse. He was not the longest-serving finance minister overall.",
                    "Accused of signing off on financial engineering decrees that fed the Ponzi collapse.",
                    "Accused of using the Finance Ministry to block appointments and contracts that did not benefit political allies."
                ]
            }
        ]
    },
    {
        id: "mohamad-fneish",
        name: "Mohamad Fneish",
        tag: "THE PARTY'S MINISTER",
        role: "Former Hezbollah Minister (Youth and Sports, Parliamentary Affairs, Administrative Reform)",
        image: "/houseOfCards/nineOfClubs.webp",
        suit: "Clubs",
        rank: "9",
        summary: "Veteran Hezbollah minister whose soft tone masked hardline loyalty. Held Administrative Reform, then Parliamentary Affairs (2014 to 2016) and Youth and Sports (2016 to 2020). Sanctioned by US Treasury OFAC as an SDGT (FANICH, Mohamed Abdel-Mottaleb, SDN ID 57616). While he preached reform, the bureaucracy crumbled. No separate criminal conviction is asserted beyond the OFAC designation.",
        quote: "Reform that never touched the Resistance",
        sections: [
            {
                title: "OFAC SDGT & THE BROTHER SCANDAL",
                content: [
                    "Sanctioned by OFAC as an SDGT (SDN ID 57616).",
                    "His brother Abdullatif Fneish was deeply implicated in the counterfeit medicine scandal, accused of selling expired and fake drugs to cancer patients.",
                    "Abdullatif Fneish was arrested in February 2013. He did not remain elusive. Fneish still claimed he would lift cover off anyone involved, a pledge critics say protected the party more than patients."
                ]
            },
            {
                title: "INSTITUTIONAL CAPTURE",
                content: [
                    "Accused of ensuring the Administrative Reform ministry never reformed the sectarian hiring that benefits Hezbollah.",
                    "Represented party interests in cabinet votes, keeping state policy aligned with the armed axis."
                ]
            }
        ]
    },

    // --- 8 ---
    {
        id: "emile-lahoud",
        name: "Emile Lahoud",
        tag: "THE SYRIAN CAPTAIN",
        role: "Former President of Lebanon",
        image: "/houseOfCards/eightOfSpades.webp",
        suit: "Spades",
        rank: "8",
        summary: "General-turned-President who symbolized the peak of Syrian occupation. His term was forcibly extended in 2004, triggering the crisis that led to Hariri assassination. He presided over national polarization and the entrenchment of the security state.",
        quote: "Captain of a sinking Syrian era",
        sections: [
            {
                title: "THE FORCED EXTENSION",
                content: [
                    "His term extension, coerced by Damascus, violated the constitution and led to UN Resolution 1559.",
                    "Stood by the Syrian regime during the Cedar Revolution, isolating the presidency from the street."
                ]
            },
            {
                title: "INSTITUTIONAL PARALYSIS",
                content: [
                    "Spent his final years in office boycotting the government, setting the precedent for later political vacuums.",
                    "Defended the security apparatus accused of orchestrating political assassinations."
                ]
            }
        ]
    },

    {
        id: "saad-hariri",
        name: "Saad Hariri",
        tag: "THE RELUCTANT HEIR",
        role: "Former Prime Minister",
        image: "/houseOfCards/eightOfDiamonds.webp",
        suit: "Diamonds",
        rank: "8",
        summary: "Inherited a political empire he could not maintain. His compromises with Hezbollah, including the Presidential Settlement, alienated Gulf backers and failed to stabilize Lebanon. He suspended political work in January 2022, leaving the Sunni community leaderless and the country in freefall.",
        quote: "Suspended political work, unfinished collapse",
        sections: [
            {
                title: "THE FAILED SETTLEMENT",
                content: [
                    "Backed Michel Aoun for president in 2016 in a deal that surrendered executive power for a facade of stability.",
                    "Critics say his capitulation to Hezbollah demands led Saudi Arabia to cut financial support to Lebanon."
                ]
            },
            {
                title: "ECONOMIC LEGACY",
                content: [
                    "His governments continued the borrowing policies of his father, ignoring warnings of the coming crash.",
                    "Resigned in 2019 under street pressure, admitting the political class had failed."
                ]
            }
        ]
    },
    {
        id: "sleiman-frangieh",
        name: "Sleiman Frangieh",
        tag: "THE SYSTEM'S CHILD",
        role: "Head of Marada Movement",
        image: "/houseOfCards/eightOfHearts.webp",
        suit: "Hearts",
        rank: "8",
        summary: "Marada Movement chief and former Hezbollah preferred presidential candidate. He never served as Minister of Public Works. He held Public Health, Interior, Agriculture, Housing and Cooperatives, Municipal and Rural Affairs, and Minister of State. Marada controlled Public Works through Youssef Fenianos (2016 to 2020). Frangieh withdrew his presidential bid in January 2025 and endorsed Joseph Aoun. On June 18, 2026, US Treasury OFAC designated Sleiman Antoine Frangie as an SDGT under E.O. 13224 (SDN ID 57924) for materially assisting Hezbollah.",
        quote: "Dynasty, Hezbollah backing, OFAC SDGT",
        sections: [
            {
                title: "HEZBOLLAH CHOICE, THEN WITHDRAWAL",
                content: [
                    "Was Hezbollah preferred presidential candidate. That candidacy paralyzed parliament for years while the Shiite Duo refused alternatives.",
                    "Withdrew in January 2025 and endorsed Joseph Aoun, who was elected on January 9, 2025.",
                    "Openly supported the Army-People-Resistance formula that legitimizes Hezbollah weapons. His public friendship with Bashar al-Assad belonged to the era before Assad was deposed in December 2024."
                ]
            },
            {
                title: "FALSE PUBLIC WORKS CLAIM CORRECTED",
                content: [
                    "Frangieh never served as Minister of Public Works. That portfolio was held for Marada by Youssef Fenianos from 2016 to 2020.",
                    "Critics associated Marada Public Works control with Ministry of Asphalt patronage networks. That record belongs to Fenianos tenure, not a Frangieh ministry he never held.",
                    "Inherited his political seat from his grandfather and father, the entrenched feudal model."
                ]
            },
            {
                title: "JUNE 18, 2026 OFAC SDGT DESIGNATION",
                content: [
                    "Sanctioned by OFAC on June 18, 2026 as an SDGT under E.O. 13224 (SDN ID 57924) for materially assisting Hezbollah.",
                    "The designation is an official US Treasury action. It is not a Lebanese criminal conviction."
                ]
            }
        ]
    },

    // --- 7 ---

    {
        id: "michel-sleiman",
        name: "Michel Sleiman",
        tag: "FAILED COMMANDER IN CHIEF",
        role: "Former President of Lebanon",
        image: "/houseOfCards/sevenOfSpades.webp",
        suit: "Spades",
        rank: "7",
        summary: "Former army commander and president (2008 to 2014). Marketed the Baabda Declaration as neutrality, then failed to enforce it when Hezbollah fought in Syria. His presidency did not curb Hezbollah weapons or the corruption that later detonated the state. He left office without a successor and opened the cycle of presidential vacuums. No criminal conviction.",
        quote: "Neutrality that failed to stop Hezbollah",
        sections: [
            {
                title: "BAABDA DECLARATION, ZERO ENFORCEMENT",
                content: [
                    "Brokered the 2012 Baabda Declaration to keep Lebanon out of the Syrian war. Hezbollah violated it within days.",
                    "Called for a defense strategy to fold Hezbollah arms into the state, then failed to impose that strategy as commander in chief.",
                    "Critics say the declaration became a slogan while the militia kept its arsenal and its Syrian front."
                ]
            },
            {
                title: "PRESIDENCY THAT DID NOT CONFRONT COLLAPSE",
                content: [
                    "His 2008 to 2014 term did not curb Hezbollah or the corruption networks that captured ministries.",
                    "Left office without a successor, starting the presidential vacuum cycle.",
                    "The Syrian refugee crisis and the erosion of the state monopoly on violence accelerated on his watch."
                ]
            }
        ]
    },

    {
        id: "salim-sfeir",
        name: "Salim Sfeir",
        tag: "THE DENIER",
        role: "Head of Association of Banks",
        image: "/houseOfCards/sevenOfClubs.webp",
        suit: "Clubs",
        rank: "7",
        summary: "Face of the banking denial campaign. Still Chairman of the Association of Banks in Lebanon, reappointed in September 2026 for a fourth term. In late 2019 he publicly claimed the money is safe and the money is there while banks were locking doors. He led lobbying against the IMF plan, protecting bank shareholders at depositor expense. No criminal conviction.",
        quote: "Denial as banking policy",
        sections: [
            {
                title: "ORGANIZED DENIAL",
                content: [
                    "Led the campaign to torpedo the 2020 Lazard recovery plan, arguing the state, not banks, should bear the losses.",
                    "In late 2019 he reportedly stated that the money is there and that the money is safe, days before banks imposed total capital controls. Those statements are attributed public remarks, not a court finding of fraud."
                ]
            },
            {
                title: "PROTECTING SHAREHOLDERS",
                content: [
                    "Accused of prioritizing bank capital over the life savings of millions of Lebanese.",
                    "Critics say his assurances gaslit a population that lost everything.",
                    "Reappointed ABL chairman in September 2026. The denial lobby still holds the microphone."
                ]
            }
        ]
    },

    // --- 6 ---

    {
        id: "marwan-kheireddine",
        name: "Marwan Kheireddine",
        tag: "THE YOUNG TURK",
        role: "Chairman of AM Bank",
        image: "/houseOfCards/sixOfHearts.webp",
        suit: "Hearts",
        rank: "6",
        summary: "Former minister and banker who became an aggressive defender of the banking sector. Placed under formal investigation in France in April 2023 in the Salameh probe for alleged money laundering and conspiracy. No conviction. He later returned to Beirut. He ran for parliament in 2022 on a depositor-protection platform and lost.",
        quote: "Banks defended, depositors still wiped out",
        sections: [
            {
                title: "FRENCH INDICTMENT, NO CONVICTION",
                content: [
                    "Indicted in France in April 2023, placed under formal investigation (mis en examen) for alleged participation in a criminal conspiracy and money laundering tied to Riad Salameh. No conviction.",
                    "Accused of falsifying records to hide Salameh wealth in his bank.",
                    "Returned to Beirut after the French proceedings. The case remains an indictment, not a conviction."
                ]
            },
            {
                title: "LIRIFICATION",
                content: [
                    "A vocal proponent of lirification, forcing depositors to withdraw dollars in collapsed local currency.",
                    "Known for aggressive media attacks on anyone who criticized the banks."
                ]
            }
        ]
    },
    {
        id: "raja-salameh",
        name: "Raja Salameh",
        tag: "THE CONDUIT",
        role: "Brother of former Central Bank Governor Riad Salameh",
        image: "/houseOfCards/sixOfSpades.webp",
        suit: "Spades",
        rank: "6",
        summary: "Younger brother of former Central Bank Governor Riad Salameh and owner of Forry Associates. Accused of receiving more than $300 million in illicit commissions from the Central Bank and funneling them offshore. Arrested in Lebanon in 2022 and later released on bail. Charged in France in 2024. Never arrested in France. Sanctioned by the US, UK, and Canada on August 10, 2023 (OFAC SDN ID 44581). No final conviction.",
        quote: "Forry commissions and the family pipeline",
        sections: [
            {
                title: "FORRY ASSOCIATES",
                content: [
                    "Accused of signing a secret Central Bank contract that generated millions in commissions for allegedly doing no work.",
                    "Arrested in Lebanon in 2022 (later released on bail), charged in France in 2024, and sanctioned by the US, UK, and Canada in August 2023. He was not arrested in France."
                ]
            },
            {
                title: "FAMILY BUSINESS",
                content: [
                    "His Lebanese arrest cracked the aura of untouchability around the Salameh family.",
                    "Accused of using Paris and London real estate to launder proceeds of the alleged embezzlement. No final conviction."
                ]
            }
        ]
    },
    {
        id: "salim-jreissati",
        name: "Salim Jreissati",
        tag: "THE LEGAL FIXER",
        role: "Former Justice Minister",
        image: "/houseOfCards/sixOfDiamonds.webp",
        suit: "Diamonds",
        rank: "6",
        summary: "Former Minister of Justice (2016 to 2019) and senior advisor to former President Michel Aoun. Critics and rights groups have accused him of political interference in the judiciary. He was named alongside Gebran Bassil in a 2022 US civil lawsuit filed by private plaintiffs. He is not sanctioned by US Treasury OFAC. No criminal conviction.",
        quote: "Law as the presidency interpreted it",
        sections: [
            {
                title: "JUDICIAL INTERFERENCE ALLEGATIONS",
                content: [
                    "Critics and rights groups accused him of political interference in the judiciary and of using the Justice Ministry to protect allies. Those are allegations, not a sanctions finding.",
                    "Accused of pressuring judges to release assistants of Hezbollah financiers. No conviction.",
                    "He is not on the OFAC SDN list. Claims that the US Treasury sanctioned him for bribery or judicial interference are false and withdrawn."
                ]
            },
            {
                title: "THE PRESIDENT SHIELD & 2022 CIVIL SUIT",
                content: [
                    "Named alongside Gebran Bassil in a 2022 US civil lawsuit filed by private plaintiffs alleging kidnapping and torture. That suit is not a DOJ prosecution and not an OFAC sanction.",
                    "Accused of drafting legal theories that justified government paralysis and blocked appointments.",
                    "Acted as a presidential gatekeeper, accused of filtering legal files to suit political agendas."
                ]
            }
        ]
    },
    // --- RANK 5 ---
    {
        id: "ghassan-oueidat",
        name: "Ghassan Oueidat",
        tag: "THE PROTECTOR",
        role: "Former Cassation Public Prosecutor (Retired Feb 2024)",
        image: "/houseOfCards/fiveOfSpades.webp",
        suit: "Spades",
        rank: "5",
        summary: "Former Cassation Public Prosecutor who retired in February 2024 and was succeeded by Jamal al-Hajjar. He charged Judge Tarek Bitar and ordered release of port blast detainees, a move critics called a coup against the investigation. The probe did not end. Bitar resumed it in 2025. On December 21, 2026, Bitar formally indicted Oueidat and issued an in absentia arrest warrant. No final conviction.",
        quote: "Prosecutor power over the port probe",
        sections: [
            {
                title: "THE COUP AGAINST THE PORT PROBE",
                content: [
                    "Issued a circular ordering security forces not to execute Judge Bitar warrants, crippling the investigation.",
                    "Recused himself over family ties to a charged minister, then returned to crush the probe when it targeted allies.",
                    "Ordered release of port blast detainees. Legal experts described it as a coup against the judiciary."
                ]
            },
            {
                title: "RETIREMENT DID NOT END ACCOUNTABILITY",
                content: [
                    "Retired in February 2024. Claims that he effectively ended accountability for the port crime are outdated.",
                    "Judge Bitar resumed the probe in 2025.",
                    "On December 21, 2026, Bitar formally indicted Ghassan Oueidat and issued an in absentia arrest warrant in the Beirut Port explosion case."
                ]
            }
        ]
    },
    {
        id: "youssef-fenianos",
        name: "Youssef Fenianos",
        tag: "THE SANCTIONED MINISTER",
        role: "Former Minister of Public Works",
        image: "/houseOfCards/fiveOfDiamonds.webp",
        suit: "Diamonds",
        rank: "5",
        summary: "Marada Movement figure who served as Minister of Public Works from 2016 to 2020, when ammonium nitrate sat at the port. Sanctioned by US Treasury OFAC as an SDGT in September 2020 (SDN ID 29677) for allegedly channeling state funds to Hezbollah and engaging in corruption. On December 21, 2026, Judge Tarek Bitar formally indicted him and recirculated the arrest warrant. No final conviction.",
        quote: "Public works, private gains",
        sections: [
            {
                title: "US SANCTIONS",
                content: [
                    "Sanctioned by OFAC in September 2020 as an SDGT (SDN ID 29677) for allegedly providing material support to Hezbollah and steering government contracts.",
                    "Accused of prioritizing party loyalty over public safety and ignoring warnings about explosive material at the port."
                ]
            },
            {
                title: "PORT INDICTMENT",
                content: [
                    "Charged with negligence for allegedly failing to secure the port despite knowledge of the danger.",
                    "Refused to appear for questioning, protected by political allies.",
                    "On December 21, 2026, Judge Tarek Bitar formally indicted Youssef Fenianos and recirculated the arrest warrant."
                ]
            }
        ]
    },
    {
        id: "edmond-fadel",
        name: "Edmond Fadel",
        tag: "THE INTELLIGENCE VETERAN",
        role: "Former Head of Army Intelligence",
        image: "/houseOfCards/fiveOfClubs.webp",
        suit: "Clubs",
        rank: "5",
        status: "apprehended",
        summary: "Former Army Intelligence chief who operated through years of spillover war and militia vetoes. Criticized for opacity in intelligence work. On December 21, 2026, Judge Tarek Bitar formally indicted Edmond Fadel and issued an arrest warrant in the Beirut Port explosion case. No final conviction.",
        quote: "Intelligence and what was ignored",
        sections: [
            {
                title: "THE SECURITY BLACK BOX",
                content: [
                    "Managed army intelligence during the spillover of the Syrian war into Lebanon.",
                    "Criticized for opacity of intelligence operations and handling of Islamist detainees."
                ]
            },
            {
                title: "PORT BLAST INDICTMENT",
                content: [
                    "On December 21, 2026, Judge Tarek Bitar formally indicted Edmond Fadel and issued an arrest warrant in the Beirut Port explosion investigation.",
                    "Represents the security architecture that stayed in place while the port bomb sat in storage.",
                    "No final conviction. The December 2026 indictment is a formal charge, not a verdict."
                ]
            }
        ]
    },

    // --- RANK 4 ---
    {
        id: "camille-daher",
        name: "Camille Daher",
        tag: "MILITARY INTELLIGENCE",
        role: "Former Head of Army Intelligence",
        image: "/houseOfCards/fourOfSpades.webp",
        suit: "Spades",
        rank: "4",
        status: "apprehended",
        summary: "Succeeded Edmond Fadel as Army Intelligence chief. His appointment was a political tug-of-war, proof that even sensitive security posts were treated as spoils. On December 21, 2026, Judge Tarek Bitar formally indicted Camille Daher and issued an arrest warrant in the Beirut Port explosion case. No final conviction.",
        quote: "Security as a negotiated settlement",
        sections: [
            {
                title: "POLITICAL APPOINTMENT",
                content: [
                    "His rise to military intelligence was brokered by political deal-making rather than pure merit.",
                    "Operated under the sectarian balance that critics say prevented the army from confronting major militias."
                ]
            },
            {
                title: "PORT BLAST INDICTMENT",
                content: [
                    "On December 21, 2026, Judge Tarek Bitar formally indicted Camille Daher and issued an arrest warrant in the Beirut Port explosion investigation.",
                    "Accused by activists of monitoring civil society rather than focusing solely on external threats.",
                    "No final conviction. The December 2026 warrant is a formal judicial act, not a verdict."
                ]
            }
        ]
    },
    {
        id: "najah-wakim",
        name: "Najah Wakim",
        tag: "SELECTIVE OPPOSITION",
        role: "Former MP / Author",
        image: "/houseOfCards/fourOfHearts.webp",
        suit: "Hearts",
        rank: "4",
        summary: "Former MP and author of Black Hands (1998), a book that attacked Hariri-era corruption. That record does not make him a neutral accountability figure. Critics cite his regional alignments and selective outrage. There are no criminal convictions, formal charges, indictments, or substantiated findings of personal corruption against Najah Wakim.",
        quote: "Loud opposition, no formal charges",
        sections: [
            {
                title: "BLACK HANDS, SELECTIVE TARGETS",
                content: [
                    "Wrote Black Hands in the late 1990s, naming postwar corruption when that was politically costly.",
                    "Faced political pressure and legal threats for naming names. That history is real. It is not a license to treat him as a saint of the opposition.",
                    "Critics say his later alignments undercut the independence his book claimed."
                ]
            },
            {
                title: "NO FORMAL CHARGES",
                content: [
                    "No criminal convictions, formal charges, indictments, or substantiated allegations of personal corruption are on record.",
                    "This card stays on the deck because of political accountability questions, not because a court has found him guilty of graft.",
                    "Opposition branding is not immunity from scrutiny."
                ]
            }
        ]
    },

    {
        id: "wafic-safa",
        name: "Wafic Safa",
        tag: "THE FIXER",
        role: "Former Head of Hezbollah Liaison and Coordination Unit (Resigned Feb 2026)",
        image: "/houseOfCards/fourOfDiamonds.webp",
        suit: "Diamonds",
        rank: "4",
        summary: "Former head of Hezbollah Liaison and Coordination Unit. Hezbollah accepted his resignation in February 2026 amid internal restructuring. He was the party channel to the Lebanese state and foreign diplomats. Sanctioned by US Treasury OFAC as an SDGT since July 2019 (SDN ID 26957). Infamous for an alleged threat against Judge Tarek Bitar. Safa denied the threat. No separate criminal conviction is asserted beyond the OFAC designation.",
        quote: "Allegedly told Bitar: we will uproot you",
        sections: [
            {
                title: "ALLEGED THREAT AGAINST JUSTICE",
                content: [
                    "Journalist Radwan Mortada reported that Safa allegedly told Judge Bitar: we will uproot you. Safa denied the threat. It is an alleged statement, not a verified standalone quote.",
                    "Accused of acting as the enforcer who kept state institutions off Hezbollah red lines."
                ]
            },
            {
                title: "SANCTIONED INTERMEDIARY, THEN RESIGNATION",
                content: [
                    "Sanctioned by OFAC as an SDGT since July 2019 (SDN ID 26957) for allegedly exploiting ports and borders to smuggle contraband.",
                    "Accused of controlling parallel customs that let the party bypass state taxes and oversight.",
                    "Resigned as head of the Liaison and Coordination Unit in February 2026. The OFAC designation remains."
                ]
            }
        ]
    },

    // --- RANK 3 ---
    {
        id: "sobhi-tabbara",
        name: "Sobhi Tabbara",
        tag: "PRIVATE BANKER",
        role: "Private Banker / Former HSBC MENA Head",
        image: "/houseOfCards/threeOfClubs.webp",
        suit: "Clubs",
        rank: "3",
        summary: "Lebanese-Swiss private banker, not a lawyer and not a state attorney. Former Global Market Head for MENA at HSBC Global Private Banking in Geneva. Joined HBK Investments Advisory as Partner in February 2024. Media reporting has scrutinized HSBC Private Banking AML handling of Lebanese PEP accounts linked to Riad Salameh. Tabbara faces no criminal conviction or sanctions.",
        quote: "Private banker, PEP scrutiny, no conviction",
        sections: [
            {
                title: "REAL CAREER: HSBC GENEVA, THEN HBK",
                content: [
                    "Worked as Global Market Head for MENA at HSBC Global Private Banking in Geneva. He is not the State lawyer and never held that invented legal career.",
                    "Appointed Partner at HBK Investments Advisory in February 2024.",
                    "Public reporting, including The National in April 2025, examined HSBC AML handling of Riad Salameh-linked accounts. That scrutiny is institutional. It is not a conviction of Tabbara."
                ]
            },
            {
                title: "NO CONVICTION, NO SANCTIONS",
                content: [
                    "No criminal conviction or sanctions are on record against Sobhi Tabbara.",
                    "This card tracks verified public reporting on HSBC Private Banking and Lebanese politically exposed accounts, not a fabricated courtroom biography.",
                    "Accountability questions belong to the banking channel that moved PEP money, not to a fake State lawyer legend."
                ]
            }
        ]
    },
    {
        id: "abbas-ibrahim",
        name: "Abbas Ibrahim",
        tag: "THE MEDIATOR",
        role: "Former General Security Chief",
        image: "/houseOfCards/threeOfDiamonds.webp",
        suit: "Diamonds",
        rank: "3",
        status: "apprehended",
        summary: "Former Director General of General Security (2011 to 2023). Marketed as diplomat, hostage negotiator, and indispensable mediator. From 2021 to 2025, Judge Tarek Bitar requested Interior Ministry permission to prosecute or question Ibrahim. Ministers Mohammad Fahmi, then Bassam Mawlawi, refused permission. That was not an arrest warrant the Interior Minister refused to execute. On December 21, 2026, Bitar indicted Ibrahim, issued an in absentia arrest warrant after rejecting a medical excuse, and Central Criminal Investigation detained him at Clemenceau Medical Center in Beirut. No final conviction.",
        quote: "Mediator image, port indictment",
        sections: [
            {
                title: "PERMISSION REFUSED, THEN INDICTED",
                content: [
                    "From 2021, Bitar sought Interior Ministry permission to prosecute or question Ibrahim. The Interior Minister refused permission. There was no earlier Bitar arrest warrant blocked at the door.",
                    "On December 21, 2026, Judge Tarek Bitar formally indicted Abbas Ibrahim, rejected his medical excuse, and ordered his arrest.",
                    "Central Criminal Investigation detained Ibrahim at Clemenceau Medical Center in Beirut as part of the landmark Beirut Port explosion indictment."
                ]
            },
            {
                title: "THE DEALMAKER",
                content: [
                    "Accused of using diplomatic connections to market himself as indispensable to the West while accountability stalled at home.",
                    "Accused of brokering opaque deals involving oil imports and security arrangements.",
                    "His tenure solidified General Security as a political power base, not just an administrative agency."
                ]
            }
        ]
    },
    {
        id: "hassan-diab",
        name: "Hassan Diab",
        tag: "NEGLIGENT TECHNOCRAT",
        role: "Former Prime Minister",
        image: "/houseOfCards/threeOfHearts.webp",
        suit: "Hearts",
        rank: "3",
        summary: "Technocrat prime minister who presided over the default and the port explosion. Claimed to fight corruption and ended up as a shield for the ruling class. Previously charged with negligence in the port case, a charge he dismissed as political targeting. On December 21, 2026, Judge Tarek Bitar formally indicted Hassan Diab and issued an in absentia arrest warrant while Diab was in the United States. No final conviction.",
        quote: "Claimed he did not know the danger",
        sections: [
            {
                title: "THE DEFAULT",
                content: [
                    "Oversaw the first sovereign default in Lebanese history without a backup plan, accelerating the currency freefall.",
                    "His government was paralyzed by the parties that appointed him."
                ]
            },
            {
                title: "PORT INDICTMENT",
                content: [
                    "Admitted knowing about the ammonium nitrate before the blast, then said he forgot or was told it was safe.",
                    "Resigned after the explosion but stayed as caretaker PM.",
                    "On December 21, 2026, Judge Tarek Bitar formally indicted Hassan Diab and issued an in absentia arrest warrant while he was in the United States."
                ]
            }
        ]
    },
    {
        id: "rakan-nasreddine",
        name: "Rakan Nasreddine",
        tag: "QUOTA HEALTH MINISTER",
        role: "Minister of Public Health (Appointed Feb 2025)",
        image: "/houseOfCards/threeOfSpades.webp",
        suit: "Spades",
        rank: "3",
        summary: "Sitting Minister of Public Health since February 8, 2025 in Prime Minister Nawaf Salam cabinet. Infectious disease physician at AUBMC, nominated by Hezbollah under the Shia ministerial quota. He has no formal criminal charges or sanctions. The accountability issue is quota capture of a life-and-death ministry, plus documented public policy fights over health governance.",
        quote: "Health Ministry under Hezbollah quota",
        sections: [
            {
                title: "HEZBOLLAH CABINET QUOTA",
                content: [
                    "Appointed Minister of Public Health on February 8, 2025. He is Lebanon sitting Health Minister.",
                    "Nominated by Hezbollah under the Shia cabinet quota, an infectious disease physician at AUBMC.",
                    "The ministry sits at the center of public hospital collapse, medicine shortages, and postwar health emergencies. Quota appointment is the political fact."
                ]
            },
            {
                title: "NO CHARGES, STILL ACCOUNTABLE",
                content: [
                    "No formal criminal charges or sanctions are on record against Rakan Nasreddine.",
                    "Public policy controversies around Health Ministry performance remain a matter of governance scrutiny, not a fabricated corruption conviction.",
                    "A technocrat title does not erase the party quota that put him in the chair."
                ]
            }
        ]
    },

    // --- RANK 2 ---
    {
        id: "imad-ousman",
        name: "Imad Othman (Ousman)",
        tag: "THE PROTECTED GENERAL",
        role: "Former Director General of the ISF (2017 to 2025)",
        image: "/houseOfCards/twoOfSpades.webp",
        suit: "Spades",
        rank: "2",
        summary: "Former Director General of the Internal Security Forces. Standard English spelling: Imad Othman. Retired in March 2025. Accused of refusing to execute an arrest warrant against Riad Salameh and of physically blocking State Security from entering Salameh home. Critics say he turned a national police force into a shield for the elite. No final conviction.",
        quote: "Politics over judicial warrants",
        sections: [
            {
                title: "BLOCKING JUSTICE",
                content: [
                    "Accused of personally intervening to prevent the arrest of the Central Bank Governor, citing instability.",
                    "Prosecuted by Judge Ghada Aoun for alleged obstruction of justice, then shielded by the Prime Minister. No final conviction."
                ]
            },
            {
                title: "SECTARIAN LOYALTY",
                content: [
                    "Critics say loyalty to the Future Movement often superseded duty to the judiciary.",
                    "Accused of transforming the ISF into a partisan tool in political battles.",
                    "Retired as ISF Director General in March 2025 after serving from 2017 to 2025."
                ]
            }
        ]
    },
    {
        id: "jean-kahwaji",
        name: "Jean Kahwaji",
        tag: "THE WEALTHY GENERAL",
        role: "Former Army Commander",
        image: "/houseOfCards/twoOfHearts.webp",
        suit: "Hearts",
        rank: "2",
        status: "apprehended",
        summary: "Former Army Commander indicted for alleged illicit enrichment after investigators flagged millions in bank accounts unexplained by official salary. That 2020 illicit enrichment case later expired under the statute of limitations for Kahwaji and four other retired officers. On December 21, 2026, Judge Tarek Bitar formally indicted and detained Jean Kahwaji in the Beirut Port explosion investigation. No final conviction.",
        quote: "Uniform, wealth, port indictment",
        sections: [
            {
                title: "ILLICIT ENRICHMENT CASE EXPIRED",
                content: [
                    "One of eight retired officers charged with allegedly accumulating vast wealth through corrupt means.",
                    "Allegedly used his position to secure contracts and favors for associates.",
                    "Kahwaji and four other retired officers later escaped prosecution in that 2020 illicit enrichment case because the statute of limitations expired."
                ]
            },
            {
                title: "DECEMBER 21, 2026 PORT INDICTMENT",
                content: [
                    "On December 21, 2026, Judge Tarek Bitar formally indicted and detained Jean Kahwaji in the Beirut Port explosion investigation.",
                    "The expired enrichment case did not close the port file.",
                    "No final conviction. Detention and indictment are not a verdict."
                ]
            }
        ]
    },
    {
        id: "abdel-rahman-mabsout",
        name: "Abdel Rahman Mabsout",
        tag: "THE TERRORIST",
        role: "ISIS Operative (Deceased)",
        image: "/houseOfCards/twoOfClubs.webp",
        suit: "Clubs",
        rank: "2",
        status: "deceased",
        summary: "Deceased ISIS operative who attacked Tripoli on June 3, 2019 and blew himself up. Released from Roumieh Prison in late 2017, he launched the attack about 18 months later. The rampage exposed failures of detention, monitoring, and rehabilitation.",
        quote: "The system created its own monster",
        sections: [
            {
                title: "SECURITY FAILURE",
                content: [
                    "Released from Roumieh Prison in late 2017 despite known extremist ties, then launched a deadly attack on June 3, 2019, more than 18 months later.",
                    "His case highlighted the lack of coordination and the revolving door of Lebanese prisons."
                ]
            },
            {
                title: "THE VIOLENT END",
                content: [
                    "Killed four security personnel before blowing himself up on June 3, 2019. He is deceased.",
                    "A grim reminder of radicalization in neglected peripheries and of a state that released a known extremist."
                ]
            }
        ]
    },

    // --- JOKERS ---
    {
        id: "joker-chaos",
        name: "Systemic Chaos",
        tag: "THE VOID",
        role: "The State of Decay",
        image: "/houseOfCards/joker-1.webp",
        suit: "Joker",
        rank: "Joker",
        summary: "The wildcard that trumps all plans. It represents the unpredictability of living in a failed state: hyperinflation, sudden blackouts, stray bullets, and the total absence of a safety net. It is the daily reality of the Lebanese citizen.",
        quote: "Expect the worst",
        sections: [
            {
                title: "TOTAL COLLAPSE",
                content: [
                    "The erasure of savings, hopes, and futures.",
                    "The rule of the jungle replacing the rule of law."
                ]
            }
        ]
    },
    {
        id: "joker-meddling",
        name: "Foreign Meddling",
        tag: "THE PUPPET MASTER",
        role: "External Influence",
        image: "/houseOfCards/joker-2.webp",
        suit: "Joker",
        rank: "Joker",
        summary: "The invisible hand that moves the cards. Whether from the West or the East, foreign powers have always treated Lebanon as a proxy battlefield. This card represents the fact that the true decision-makers are often not even in the deck.",
        quote: "Sovereignty treated as a myth",
        sections: [
            {
                title: "PROXY WARS",
                content: [
                    "Decisions made in Tehran, Washington, Riyadh, or Paris that determine the fate of Beirut.",
                    "The eternal curse of being a small country in a dangerous neighborhood."
                ]
            }
        ]
    }
];