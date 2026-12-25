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
        summary: "Ex-Army Commander and Civil War Faction Leader. Judicial probes and media say he tolerated widespread graft among loyalists and deflected blame for scandals while his family faced corruption allegations. Aoun's presidency ended amid economic ruin, political deadlock, and continuing investigations into state embezzlement and the Beirut port disaster.",
        quote: "Marketed as a reformist 'strongman,' Aoun left behind a divided nation and failing institutions.",
        sections: [
            {
                title: "PERVASIVE CORRUPTION CHARGES",
                content: [
                    "Alleged to have diverted public funds abroad via family accounts since the 1980s, now a subject of judicial probes.",
                    "Son-in-law Gebran Bassil, a U.S.-sanctioned figure, leveraged Aoun's political patronage to dominate ministries, accused of corrupt enrichment.",
                    "Accused of shielding criminal graft among loyalists and securing sectarian loyalty."
                ]
            },
            {
                title: "HEZBOLLAH ALLIANCE & POLITICAL OBSTRUCTION",
                content: [
                    "Aligned with Hezbollah during presidency, facilitating its political and military dominance; blocked judicial actions against Hezbollah.",
                    "Free Patriotic Movement, his political faction, implicated in shielding Hezbollah's illicit economic activities."
                ]
            },
            {
                title: "BETRAYED PROMISES & FOREIGN ALLIANCES",
                content: [
                    "Alliance with Hezbollah and support for Assad regime isolated Lebanon, entrenching Iran's influence and isolating Lebanon from critical Western and Gulf partners.",
                    "Supported the Assad regime in Syria's civil war, further damaging Lebanon's international standing and driving away investment.",
                    "Massive protests in 2019 blamed Aoun and his policy reversals for plunging Lebanon into record poverty, inequality, and infrastructural collapse."
                ]
            },
            {
                title: "LEGACY OF CRISIS & PARALYSIS",
                content: [
                    "Oversaw Lebanon's economic collapse and the Beirut port explosion.",
                    "Left a fractured state with ongoing economic and political instability.",
                    "Multiple ongoing corruption and negligence investigations."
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
        summary: "Former Deputy Secretary-General (1991-2024). US-designated terrorist leader and Hezbollah's strategic chief, Qassem is known for fusing militant command and public threats against Lebanese disarmament. As Nasrallah's successor, he deepens Iran's reach, rejects compromise, and openly threatens civil war while targeting US and Israeli interests.",
        quote: "At Iran's command, Qassem sacrifices Lebanon's future for Hezbollah's arms.",
        sections: [
            {
                title: "MILITARY-CLERICAL MASTERMIND",
                content: [
                    "Co-founded Hezbollah in 1982 after the Israeli invasion; became the most influential strategist.",
                    "Oversaw election campaigns, Iranian funding networks, and operational policy.",
                    "Merged militant and political spheres to block disarmament and reforms.",
                    "Rejects any separation between Hezbollah's political front and armed wing."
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
                    "Acts as Tehran's key conduit, deferring to the Iranian Supreme Leader in strategic council decisions.",
                    "Increased Hezbollah's alignment with Iran's IRGC-Qods Force, extending proxy threats against Israel, Saudi Arabia, and US assets.",
                    "Relocated to Tehran in late 2024 after leadership assassinations, cementing both his loyalty and immunity under Iranian protection."
                ]
            },
            {
                title: "US POLICY & LEBANON CRISIS",
                content: [
                    "Qassem's open threats (\"no life in Lebanon\" if Hezbollah is disarmed) are seen as veiled civil war warnings.",
                    "Obstructing UN/US efforts to enforce Resolution 1701 & isolate Iranian proxies.",
                    "Orchestrates propaganda, sanctions evasion, and global fundraising, with DOJ/OFAC targeting his support structures.",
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
        summary: "The longest-serving parliament speaker in the world, holding the gavel since 1992. A master of political maneuvering, Berri controls the legislative agenda and leads the Amal Movement. He is accused of turning the parliament into a fortress for the corrupt elite, orchestrating the paralysis of state institutions, and using the 'Council of the South' as a patronage mill.",
        quote: "I am the master of the game; nothing passes without my signature.",
        sections: [
            {
                title: "PARLIAMENTARY DICTATORSHIP",
                content: [
                    "Has successfully blocked every major reform bill in the last decade, including capital controls and forensic audits.",
                    "Uses his power to shut down parliament sessions whenever his political interests are threatened."
                ]
            },
            {
                title: "COUNCIL OF THE SOUTH CORRUPTION",
                content: [
                    "Accused of treating the state-funded Council of the South as a private bank for the Amal Movement.",
                    "Billions of dollars in infrastructure projects awarded to loyalists with little to show on the ground."
                ]
            },
            {
                title: "BLOCKING JUSTICE",
                content: [
                    "Instrumental in protecting MPs and ministers from being questioned in the Beirut Port explosion investigation.",
                    "His 'security police' in parliament were filmed attacking protesters during the 2019 revolution."
                ]
            }
        ]
    },
    {
        id: "gebran-bassil",
        name: "Gebran Bassil",
        tag: "DIRTY MONEY & CORRUPTION SAGA",
        role: "Lebanon FPM Leader - MP - Former Minister",
        image: "/houseOfCards/aceOfHearts.webp",
        suit: "Hearts",
        rank: "Ace",
        summary: "Leading the Free Patriotic Movement, Bassil has been central to Lebanon's energy and political crises. His tenure oversaw billions in sector losses and controversial contracts. Accused of large-scale financial abuse, his 'reformist' claims clash with a legacy of managing ministries that drained public resources and faced sanctions for corruption.",
        quote: "Dirty Money & Corruption Saga",
        sections: [
            {
                title: "CONTRACTS & COMMISSIONS",
                content: [
                    "$7.7Bil in Contracts awarded, with over £57M in commissions and kickbacks indicating large-scale financial abuse.",
                    "$6M Turkish Powership Commission received from Turkish power ship deals, highlighting individual profiteering.",
                    "$51M Bisri Dam Commission taken from the Bisri Dam project underscoring significant personal enrichment."
                ]
            },
            {
                title: "SECTOR LOSSES",
                content: [
                    "$6.1Bil in Sector Losses in Telecom, Energy and Infrastructure, reflecting widespread mismanagement.",
                    "$40-$50Bil Electricity Sector Losses representing a major drain on public resources.",
                    "$6Bil Telecom Overpayments in excessive payments, contributing to a total sector spend of $17Bil."
                ]
            },
            {
                title: "ILLICIT GAINS & RESTITUTION",
                content: [
                    "$87M in Direct Illicit Gains estimated, quantifying the personal benefit from corrupt activities.",
                    "$8.63Bil Total Restitution reflecting the overall financial impact of the scandals."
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
        summary: "Lebanon's most notorious financial defendant. Former Central Bank Governor of Lebanon (1993-2023). The 'mastermind' banker praised as a wizard, unmasked as the architect of Lebanon's collapse. Built a network for elite embezzlement, laundering, and regime survival. Salameh's legacy is a bankrupt nation, shattered currency, and unchecked corruption with global footprints.",
        quote: "Salameh ran Lebanon's finances for 30 years, then dodged prosecution while evidence mounted.",
        sections: [
            {
                title: "THE ARCHITECT OF FINANCIAL FRAUD AND RUIN",
                content: [
                    "Embezzled $330M+ in public funds (2002-2015) via his brother's firm, Forry Associates, hiding proceeds through shell companies and European real estate.",
                    "Arrested in September 2024 on $42M embezzlement charges, bail cut from $53M to $14M.",
                    "Posted $14M bail in Sept 2025 despite frozen assets.",
                    "Ran a Ponzi scheme to prop up Lebanon's pound; $70 billion in losses."
                ]
            },
            {
                title: "HEZBOLLAH & POLITICAL ENABLERS",
                content: [
                    "Allowed Hezbollah's cash networks to thrive, turning a blind eye to illegal dollar flows and sanctioned exchange houses.",
                    "Accused of enabling systemic corruption with political allies, especially Hariri, ignoring bankruptcy warnings for decades."
                ]
            },
            {
                title: "SALAMEH'S CIRCLE OF IMPUNITY",
                content: [
                    "Raja Salameh (Brother): Sanctioned and indicted in Paris for $330M embezzlement and laundering scams.",
                    "Nady Salameh (Son): Sanctioned, properties frozen.",
                    "Marianne Hoayek (Assistant): Sanctioned for aiding corruption deals and funneling offshore commissions.",
                    "Anna Kosakova (Associate): Sanctioned for laundering Salameh's real estate empire."
                ]
            },
            {
                title: "INTERNATIONAL INVESTIGATIONS, GLOBAL FALLOUT",
                content: [
                    "Under probe in Switzerland, France, Germany, and Luxembourg for laundering $300M+ with $100M moved through EU banks, unchecked.",
                    "French and German arrest warrants issued.",
                    "Sanctioned by U.S., UK, and Canada since August 2023; Interpol red notice active."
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
        summary: "Former Head of Progressive Socialist Party (1977-2023). Accused of smuggling $500M abroad during Lebanon's crisis, while hypocritically condemning others' capital flight. Controls Druze areas through patronage and vote-buying, with wealth from family estates and telecoms tied to feudal networks.",
        quote: "Master of sectarian patronage and silent deals.",
        sections: [
            {
                title: "THE KINGMAKER WHO SWITCHES SIDES",
                content: [
                    "Supported Hezbollah's armed 'resistance,' now flips to calling for their disarmament.",
                    "Peddles deals with Syria, Turkey, and Gulf states - whoever pays to keep his Druze fiefdom safe.",
                    "Denies Lebanese claim to Shebaa Farms, sacrificing national sovereignty for geopolitical gain.",
                    "Accused of smuggling $500M during Lebanon's crisis."
                ]
            },
            {
                title: "INNER CIRCLE",
                content: [
                    "Taymour Jumblatt: Born to rule; inherits power, wealth, and a legacy of misused funds.",
                    "PSP loyalists: Masters of vote-buying, public contract abuse, and sectarian favoritism.",
                    "Party allies: Linked to cover-ups and corruption probes; influence protected by family ties.",
                    "Hezbollah & Berri: Deals built on silence, mutual protection, and deflecting blame for Lebanon's collapse."
                ]
            },
            {
                title: "THE PROTECTED WARLORD",
                content: [
                    "Linked to brutal 1980s civil war massacres, yet immune from justice under amnesty laws.",
                    "Resigned as party head but pulls strings behind the scenes.",
                    "Shapes Lebanon's broken sectarian politics to stay in power."
                ]
            },
            {
                title: "THE DIVIDED STATE",
                content: [
                    "Druze lands torn by bitter rivalries with Arslan, Wahab, and Syrian Druze factions.",
                    "Jumblatt manipulates these divisions to maintain grip on power, alienating many Druze."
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
        summary: "While he presents reform programs and negotiates with international institutions, critics say Jaber preserves entrenched networks rather than challenging the system. Despite new digital finance initiatives and improved tax collection, his role remains defined by the country's unresolved crises and skepticism from both citizens and opposition figures.",
        quote: "Old allies, old scandals. Jaber is what's wrong with Lebanese \"renewal.\"",
        sections: [
            {
                title: "THE POLITICAL BURDEN OF AMAL CORRUPTION",
                content: [
                    "Affiliated with the Amal Movement, long accused of corruption and mismanagement in southern Lebanon.",
                    "Protesters in the 2019 uprising destroyed signs at his Tyre office, showing rage at Amal's entrenched networks."
                ]
            },
            {
                title: "HEZBOLLAH ALLIANCE & BALANCING ACT",
                content: [
                    "Key figure in the \"Shiite Duo\", aligning politically with Hezbollah in multiple governments.",
                    "Accused of lobbying against Western sanctions on Hezbollah in 2017.",
                    "Advocated in 2025 for the state's monopoly on arms.",
                    "Absence from a 2025 Cabinet meeting on disarmament stirred speculation of tension or strategic distancing."
                ]
            },
            {
                title: "REFORM IMAGE VS. PARTY LEGACY",
                content: [
                    "Defends his record as pro-reform, pushing banking secrecy amendments and tax evasion crackdowns since 2023.",
                    "Despite these efforts, social media narratives frame him through Amal's legacy of corruption and Hezbollah proximity.",
                    "Reform proposals face skepticism within both Shia political circles and foreign policy observers wary of dual loyalties."
                ]
            },
            {
                title: "BACKLASH OVER 2025 FINANCE MINISTER NOMINATION",
                content: [
                    "Critics label him a \"Hezbollah puppet\" or a \"banking lobby favorite,\" claiming he enabled cash economies that benefited allies."
                ]
            }
        ]
    },
    {
        id: "samir-hanna",
        name: "Samir Hanna",
        tag: "BANKER FRAUDSTER",
        role: "CEO of Bank Audi",
        image: "/houseOfCards/kingOfHearts.webp",
        suit: "Hearts",
        rank: "King",
        summary: "The long-serving CEO of Bank Audi, one of Lebanon's largest banks. Once hailed as a visionary, he is now central to allegations of colluding with Riad Salameh in 'financial engineering' schemes that generated massive paper profits for banks while bankrupting the state. Hanna is accused of facilitating capital flight for the elite while freezing depositors' savings.",
        quote: "We did what we had to do to survive, but the cost was the nation itself.",
        sections: [
            {
                title: "THE ENGINEERING OF COLLAPSE",
                content: [
                    "Key architect of the financial engineering operations with the Central Bank that attracted dollars at unsustainable interest rates.",
                    "These maneuvers enriched bank shareholders while deepening the sovereign debt crisis."
                ]
            },
            {
                title: "SALAMEH'S PARTNER",
                content: [
                    "Bank Audi, under his leadership, was a primary beneficiary of Riad Salameh's policies.",
                    "Named in multiple investigations regarding illicit transfers and the 'Forry' scandal commissions."
                ]
            },
            {
                title: "BLOCKING REFORMS",
                content: [
                    "Part of the banking lobby that fiercely opposed the Lazard recovery plan, protecting bank capital over depositor rights.",
                    "Accused of prioritizing dividend payouts to shareholders during the crisis onset."
                ]
            }
        ]
    },
    // --- QUEEN ---
    {
        id: "ghada-aoun",
        name: "Ghada Aoun",
        tag: "THE ROGUE PROSECUTOR",
        role: "Mount Lebanon Public Prosecutor",
        image: "/houseOfCards/queenOfHearts.webp",
        suit: "Hearts",
        rank: "Queen",
        summary: "A polarizing judicial figure known for her televised raids on financial institutions. While claiming to fight corruption, her investigations are widely criticized as politically motivated witch-hunts targeting opponents of the Free Patriotic Movement (FPM). She has repeatedly defied judicial dismissal orders, exposing the complete breakdown of the Lebanese judicial hierarchy.",
        quote: "Justice used as a political weapon ceases to be justice.",
        sections: [
            {
                title: "POLITICIZED RAIDS",
                content: [
                    "Orchestrated dramatic, media-covered raids on the Mecattaf money exchange and various banks, often accompanied by FPM activists rather than security forces.",
                    "Accused of selectively targeting banks aligned with her political rivals while ignoring others.",
                    "Her refusal to step down despite dismissal by the Public Prosecutor signaled the end of judicial chain of command."
                ]
            },
            {
                title: "JUDICIAL ANARCHY",
                content: [
                    "Dismissed from investigations multiple times by the Higher Judicial Council but refused to comply, breaking locks and entering sealed offices by force.",
                    "Faces over 20 complaints before the Judicial Inspection Authority, the highest for any judge in Lebanese history.",
                    "Actions have been described by legal experts as contributing to the total paralysis of the judiciary."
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
        summary: "The former Director General of General Security who constructed the Syrian-Lebanese security apparatus that dominated Lebanon post-civil war. Though released from detention in the Hariri assassination case due to 'insufficient evidence', he remains the symbol of the 'police state' era, using intimidation and intelligence dossiers to maintain influence.",
        quote: "The dossiers never disappear, they just change hands.",
        sections: [
            {
                title: "THE SYRIAN PROCONSUL",
                content: [
                    "Served as the primary enforcer of Syrian hegemony in Lebanon, orchestrating crackdowns on anti-Syrian activists and politicians.",
                    "Reinvented himself as an MP allied with Hezbollah, using his parliamentary immunity to attack judicial investigations.",
                    "Accused of maintaining a private intelligence network to blackmail political rivals."
                ]
            },
            {
                title: "JUSTICE DELAYED",
                content: [
                    "Detained for four years in connection with the Rafic Hariri assassination; his release was celebrated by Hezbollah as a victory against 'politicized international justice'.",
                    "Continues to threaten judges and journalists who investigate the security sector's dark history."
                ]
            }
        ]
    },
    {
        id: "mohammad-haidar",
        name: "Mohammad Haidar",
        tag: "THE GATEKEEPER",
        role: "Hezbollah Security Official / MP",
        image: "/houseOfCards/queenOfDiamonds.webp",
        suit: "Diamonds",
        rank: "Queen",
        summary: "A key figure in Hezbollah's security apparatus, often operating in the shadows. He is alleged to oversee the party's control over critical infrastructure, including Beirut-Rafic Hariri International Airport, facilitating the unchecked flow of illicit goods and cash that sustains the parallel state.",
        quote: "Whoever controls the ports, controls the lifeline of the nation.",
        sections: [
            {
                title: "AIRPORT HEGEMONY",
                content: [
                    "Alleged to enforce Hezbollah's de facto authority over airport security, bypassing state customs and oversight.",
                    "Linked to networks that transport cash and sensitive equipment from Iran, violating UN resolutions.",
                    "His influence ensures that the state remains blind to the parallel economy moving through its own borders."
                ]
            },
            {
                title: "THE PARALLEL ECONOMY",
                content: [
                    "Part of the network managing the party's financing, insulating it from the national banking collapse.",
                    "Resistance to IMF reforms is driven by the need to protect these illicit supply lines from international scrutiny."
                ]
            }
        ]
    },

    // --- JACK ---
    {
        id: "amer-bisat",
        name: "Amer Bisat",
        tag: "THE IGNORED PROPHET",
        role: "Economist / Former IMF Official",
        image: "/houseOfCards/jackOfDiamonds.webp",
        suit: "Diamonds",
        rank: "Jack",
        summary: "A leading global economist and BlackRock executive who diagnosed Lebanon's crisis years before the collapse. His comprehensive rescue plans were systematically ignored by the ruling elite, who preferred to loot the remaining reserves rather than implement the forensic audits he demanded.",
        quote: "They knew the ship was sinking and chose to sell the lifeboats.",
        sections: [
            {
                title: "THE LOST DECADE",
                content: [
                    "Co-authored the '10 Point Action Plan' warning of a 'lost decade' if immediate capital controls weren't implemented in 2020.",
                    "His exclusion from decision-making roles highlights the regime's allergy to competence and transparency.",
                    "Remains a vocal critic of the 'Lirification' of deposits, calling it the largest wealth transfer from the poor to the rich in history."
                ]
            },
            {
                title: "TECHNOCRATIC EXILE",
                content: [
                    "Represents the diaspora talent pool that Lebanon desperately needs but refuses to empower.",
                    "His warnings about the Central Bank's Ponzi scheme were dismissed as 'pessimism' until the savings of millions evaporated."
                ]
            }
        ]
    },
    {
        id: "fadi-akiki",
        name: "Fadi Akiki",
        tag: "THE MILITARY INQUISITOR",
        role: "Government Commissioner to the Military Court",
        image: "/houseOfCards/jackOfHearts.webp",
        suit: "Hearts",
        rank: "Jack",
        summary: "The judicial hammer of the establishment. As the head of the Military Court, Akiki is accused of weaponizing military justice to target activists, protesters, and religious figures critical of Hezbollah, while burying investigations into militia violence like the Tayyouneh clashes.",
        quote: "In the military court, orders from above weigh more than the law.",
        sections: [
            {
                title: "TARGETING DISSENT",
                content: [
                    "Infamously detained Archbishop Moussa al-Hajj, confiscating aid for the poor in a move seen as intimidation of the Church.",
                    "Routinely summons activists and journalists for 'insulting the presidency' or 'disturbing the peace,' effectively criminalizing free speech.",
                    "Criticized by human rights groups for using broad 'terrorism' charges to detain peaceful protesters."
                ]
            },
            {
                title: "SELECTIVE JUSTICE",
                content: [
                    "Accused of stalling investigations into the killing of UNIFIL peacekeepers to protect Hezbollah-linked suspects.",
                    "His tenure cemented the Military Court's reputation as a tool for political repression rather than national security."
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
        summary: "Lebanon's richest man and perennial Prime Minister. While his home city of Tripoli sank into extreme poverty, Mikati's wealth soared. Implicated in the Pandora Papers and subject to money laundering investigations in France, he represents the collision of private profit and public office.",
        quote: "Business as usual, even while the country burns.",
        sections: [
            {
                title: "GLOBAL INVESTIGATIONS",
                content: [
                    "Under investigation by French prosecutors since 2024 for money laundering and illicit enrichment involving offshore assets.",
                    "Named in the Pandora Papers for using tax havens to purchase property in Monaco while Lebanon's economy collapsed.",
                    "Accused of benefiting from subsidized housing loans meant for the poor to acquire luxury real estate."
                ]
            },
            {
                title: "CONFLICT OF INTEREST",
                content: [
                    "His telecom empire was built on state monopolies awarded during the Syrian occupation era.",
                    "As PM, he was accused of delaying necessary banking reforms to protect the interests of the bank-owning political class, including himself."
                ]
            }
        ]
    },

    // --- 10 ---
    {
        id: "alain-bifani",
        name: "Alain Bifani",
        tag: "UNACCOUNTABLE WHISTLEBLOWER",
        role: "Former Director General of Finance",
        image: "/houseOfCards/tenOfDiamonds.webp",
        suit: "Diamonds",
        rank: "10",
        summary: "The second-highest financial official who resigned in protest in 2020. He was the first to officially expose the 'Ponzi scheme' run by the banks and the Central Bank. Vilified by the establishment for revealing the scale of losses, he accuses the ruling class of choosing to implode the economy rather than admit bankruptcy.",
        quote: "They chose to sacrifice the people to save the banks' shareholders.",
        sections: [
            {
                title: "EXPOSING THE LOSSES",
                content: [
                    "Architect of the government's 2020 recovery plan that first quantified the $69 billion hole in the financial sector.",
                    "Accused the banking association and parliament of 'organized denial' to sabotage negotiations with the IMF."
                ]
            },
            {
                title: "SYSTEMIC COLLUSION",
                content: [
                    "Testified that politicians and bankers conspired to smuggle their own money out of the country while freezing small depositors' accounts.",
                    "His resignation signaled the end of any internal attempt to fix the system from within."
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
        summary: "A central figure in the Beirut Port explosion investigation. As the former Minister of Public Works, he oversaw the port during the period the ammonium nitrate was stored. He has become the face of 'parliamentary immunity,' refusing to appear for questioning and suing the judges who try to investigate him.",
        quote: "Immunity is my right, and I will not waive it.",
        sections: [
            {
                title: "WANTED FOR QUESTIONING",
                content: [
                    "Issued an arrest warrant by Judge Tarek Bitar, which he has successfully evaded due to political protection.",
                    "Accused of negligence leading to homicide for failing to remove the explosive material despite knowing of its presence."
                ]
            },
            {
                title: "JUDICIAL WARFARE",
                content: [
                    "Along with Ali Hassan Khalil, he filed dozens of lawsuits to freeze the port investigation, successfully stalling justice for years.",
                    "Re-elected to parliament in 2022, renewing the immunity that protects him from prosecution."
                ]
            }
        ]
    },
    {
        id: "ibrahim-kanaan",
        name: "Ibrahim Kanaan",
        tag: "SCAM AUDITOR",
        role: "Head of Finance & Budget Committee",
        image: "/houseOfCards/tenOfSpades.webp",
        suit: "Spades",
        rank: "10",
        summary: "The veteran MP who spent years 'auditing' budgets that never added up. As the head of the Finance Committee, he led the parliamentary challenge against the government's own financial recovery plan in 2020, disputing the loss figures. This delay effectively torpedoed the IMF deal and allowed banks to liquidate their assets while depositors were left with nothing.",
        quote: "We need to double-check the numbers while the ship sinks.",
        sections: [
            {
                title: "THE LOSS DISPUTE",
                content: [
                    "Famous for chairing the committee that claimed the government's estimated financial losses were exaggerated, aligning himself with the banking lobby.",
                    "His actions delayed the acknowledgment of bankruptcy, costing the economy billions in lost reserves."
                ]
            },
            {
                title: "POLITICAL COVER",
                content: [
                    "A key member of the Free Patriotic Movement who provided the 'technocratic' cover for political obstructionism.",
                    "Oversaw the employment of thousands of illegal hires in the public sector before elections."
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
        summary: "The unsmiling face of Hezbollah in parliament. As the head of its bloc, he delivers the party's ultimatums to the state. He famously told opponents who disagreed with the party's choices to 'drink sea water,' symbolizing the militia's dominance over political discourse.",
        quote: "We have the patience to wait for centuries.",
        sections: [
            {
                title: "PARLIAMENTARY VETO",
                content: [
                    "Orchestrates the blocking of presidential elections by withdrawing his bloc from sessions to lose quorum.",
                    "Ensures that no legislation passes that could threaten the party's military or financial autonomy."
                ]
            },
            {
                title: "IDEOLOGICAL ENFORCER",
                content: [
                    "Regularly attacks opponents as 'traitors' or 'western agents' to silence dissent.",
                    "Justifies the parallel economy and weapons as essential for national defense."
                ]
            }
        ]
    },

    // --- 9 ---
    {
        id: "ali-mamluk",
        name: "Ali Mamluk",
        tag: "THE PUPPET MASTER",
        role: "Syrian Security Chief",
        image: "/houseOfCards/nineOfDiamonds.webp",
        suit: "Diamonds",
        rank: "9",
        summary: "A symbol of the continued Syrian intelligence interference in Lebanon. Indicted for plotting terror attacks with Michel Samaha to incite sectarian strife. Despite being a foreign official, his influence permeates the Lebanese security and political structure, representing the 'tutelage' that never truly ended.",
        quote: "Chaos is a tool of control.",
        sections: [
            {
                title: "THE SAMAHA-MAMLUK PLOT",
                content: [
                    "Indicted by the Lebanese military tribunal for smuggling explosives into Lebanon to assassinate religious and political figures.",
                    "The plot was intended to trigger a civil war to divert attention from the uprising in Syria."
                ]
            },
            {
                title: "SANCTIONED ENFORCER",
                content: [
                    "Under US and EU sanctions for human rights abuses in Syria and destabilizing activities in Lebanon.",
                    "Maintains deep channels with Lebanese allies to ensure Beirut remains aligned with the 'Axis of Resistance'."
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
        summary: "Nabih Berri's political enforcer and the longest-serving Finance Minister during the collapse. Sanctioned by the US for corruption and material support to Hezbollah. He is currently a fugitive from justice in the Beirut Blast probe, yet he continues to sit in parliament, shielded by immunity.",
        quote: "I am immune, and the judge is politicized.",
        sections: [
            {
                title: "WANTED & SANCTIONED",
                content: [
                    "Issued an arrest warrant by Judge Tarek Bitar for the Port Blast but refused to appear, claiming the judge lacked authority.",
                    "Sanctioned by the US Treasury for demanding kickbacks on government contracts and moving money for Hezbollah."
                ]
            },
            {
                title: "FINANCIAL ENGINEER",
                content: [
                    "Signed off on the financial engineering decrees that led to the Ponzi scheme collapse.",
                    "Accused of using the Ministry of Finance to block appointments and contracts that didn't benefit his political allies."
                ]
            }
        ]
    },
    {
        id: "mohamad-fneish",
        name: "Mohamad Fneish",
        tag: "THE PARTY'S MINISTER",
        role: "Former Minister of Administrative Reform",
        image: "/houseOfCards/nineOfClubs.webp",
        suit: "Clubs",
        rank: "9",
        summary: "A veteran Hezbollah minister known for his soft-spoken demeanor which masks hardline loyalty. While he served as Minister of Administrative Reform, the state bureaucracy crumbled. He is often the figure used by the party to interface with the state institutions they ultimately undermine.",
        quote: "Reform is good, as long as it doesn't touch the Resistance.",
        sections: [
            {
                title: "THE BROTHER'S SCANDAL",
                content: [
                    "His brother was deeply implicated in the 'Forgery of Medicine' scandal, selling expired and fake drugs to cancer patients.",
                    "Fneish claimed he would 'lift the cover' off anyone involved, yet his brother remained elusive, highlighting the party's protection network."
                ]
            },
            {
                title: "INSTITUTIONAL CAPTURE",
                content: [
                    "Ensured that the 'Administrative Reform' ministry never actually reformed the sectarian hiring practices that benefit his party.",
                    "Represented the party's interests in cabinet votes, ensuring state policy aligned with regional axes."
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
        summary: "The General-turned-President who symbolized the peak of the Syrian occupation. His term was forcibly extended in 2004, triggering the events that led to Hariri's assassination. He presided over the polarization of the country and the entrenchment of the security state.",
        quote: "I am the captain of the ship, even if it is sinking.",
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
                    "Spent his final years in office boycotting the government, setting the precedent for the political vacuums that followed.",
                    "Defended the 'security apparatus' accused of orchestrating political assassinations."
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
        summary: "Inherited a political empire he couldn't maintain. His compromises with Hezbollah (the 'Presidential Settlement') alienated his Gulf backers and failed to stabilize Lebanon. He bowed out of politics in 2022, leaving the Sunni community leaderless and the country in freefall.",
        quote: "I am suspending my political work.",
        sections: [
            {
                title: "THE FAILED SETTLEMENT",
                content: [
                    "Elected Michel Aoun as president in 2016 in a deal that surrendered executive power for a facade of stability.",
                    "His capitulation to Hezbollah's demands led to Saudi Arabia cutting financial support to Lebanon."
                ]
            },
            {
                title: "ECONOMIC LEGACY",
                content: [
                    "His governments continued the borrowing policies of his father, ignoring warnings of the coming crash.",
                    "Resigned in 2019 under pressure from the streets, admitting the political class had failed."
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
        summary: "The 'Crown Prince' of the North and Hezbollah's preferred candidate for president. He prides himself on his personal friendship with Bashar al-Assad. His candidacy paralyzed the parliament for years, as the 'Shia Duo' refused to consider anyone else.",
        quote: "My grandfather told me...",
        sections: [
            {
                title: "HEZBOLLAH'S CHOICE",
                content: [
                    "Backed by the 'Axis of Resistance' for the presidency, blocking any reformist candidate.",
                    "Openly supports the 'Army-People-Resistance' formula that legitimizes Hezbollah's weapons."
                ]
            },
            {
                title: "FEUDAL LORD",
                content: [
                    "Inherited his political seat from his grandfather and father, representing the entrenched feudal system.",
                    "His ministry (Public Works) was famously associated with the corrupt 'Ministry of Asphalt' patronage networks."
                ]
            }
        ]
    },

    // --- 7 ---

    {
        id: "michel-sleiman",
        name: "Michel Sleiman",
        tag: "THE NEUTRAL GENERAL",
        role: "Former President of Lebanon",
        image: "/houseOfCards/sevenOfSpades.webp",
        suit: "Spades",
        rank: "7",
        summary: "The President who tried to disassociate Lebanon from regional wars with the 'Baabda Declaration,' only to be mocked by Hezbollah as having 'wooden' logic. His tenure saw the beginning of the Syrian refugee crisis and the erosion of the state's monopoly on violence.",
        quote: "Neutrality is the only salvation.",
        sections: [
            {
                title: "BAABDA DECLARATION",
                content: [
                    "Broker of the 2012 agreement to keep Lebanon neutral in the Syrian war, which Hezbollah famously violated days later.",
                    "Called for a defense strategy that would integrate Hezbollah's arms into the state, making him a target of the militia."
                ]
            },
            {
                title: "POLITICAL ISOLATION",
                content: [
                    "Left office without a successor, beginning the cycle of presidential vacuums.",
                    "His influence waned as the political polarization between March 8 and March 14 destroyed the center."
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
        summary: "The face of the banking crisis. As head of the Association of Banks (ABL), he famously declared 'The money is safe' while banks were locking doors. He led the ferocious lobbying campaign against the IMF plan, protecting bank shareholders at the expense of depositors.",
        quote: "We are not bankrupt; we just don't have liquidity.",
        sections: [
            {
                title: "ORGANIZED DENIAL",
                content: [
                    "Led the campaign to torpedo the 2020 Lazard recovery plan, arguing that the state, not banks, should bear the losses.",
                    "Infamously stated 'the money is there' days before banks imposed total capital controls."
                ]
            },
            {
                title: "PROTECTING SHAREHOLDERS",
                content: [
                    "Accused of prioritizing the protection of bank capital over the life savings of millions of Lebanese.",
                    "His statements are seen as gaslighting a population that has lost everything."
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
        summary: "A former minister and banker who became the aggressive defender of the banking sector. Indicted in France for money laundering in connection with Riad Salameh. He famously ran for parliament in 2022 on a platform of protecting depositors, only to lose spectacularly.",
        quote: "The banks did not steal your money.",
        sections: [
            {
                title: "FRENCH INDICTMENT",
                content: [
                    "Indicted by French prosecutors for participation in a criminal conspiracy and money laundering.",
                    "Accused of falsifying records to hide Riad Salameh's wealth in his bank."
                ]
            },
            {
                title: "LIRIFICATION",
                content: [
                    "A vocal proponent of 'Lirification', forcing depositors to withdraw dollars in worthless local currency.",
                    "Known for his aggressive media appearances attacking anyone who criticizes the banks."
                ]
            }
        ]
    },
    {
        id: "raja-salameh",
        name: "Raja Salameh",
        tag: "THE CONDUIT",
        role: "Brother of Riad Salameh",
        image: "/houseOfCards/sixOfSpades.webp",
        suit: "Spades",
        rank: "6",
        summary: "The younger brother of the Central Bank Governor and the owner of 'Forry Associates'. He is the key figure in the embezzlement scheme, accused of receiving over $300 million in illicit commissions from the Central Bank and funneling them to offshore accounts.",
        quote: "The silent partner in the heist of the century.",
        sections: [
            {
                title: "FORRY ASSOCIATES",
                content: [
                    "Signed a secret contract with the Central Bank that garnered millions in commissions for doing no work.",
                    "Arrested in Lebanon and France for illicit enrichment and money laundering."
                ]
            },
            {
                title: "FAMILY BUSINESS",
                content: [
                    "His arrest broke the aura of untouchability surrounding the Salameh family.",
                    "Used real estate in Paris and London to launder the proceeds of the alleged embezzlement."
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
        summary: "The legal mastermind for the Aoun presidency. Sanctioned by the US for using his position as Justice Minister to undermine investigations and protect political allies. He is accused of turning the judiciary into a tool for political retribution.",
        quote: "The law is what we interpret it to be.",
        sections: [
            {
                title: "JUDICIAL INTERFERENCE",
                content: [
                    "Sanctioned by the US Treasury for soliciting bribes and interfering in judicial proceedings.",
                    "Accused of pressuring judges to release assistants of Hezbollah financiers."
                ]
            },
            {
                title: "THE PRESIDENT'S SHIELD",
                content: [
                    "Drafted the legal theories that justified the paralysis of the government and the obstruction of appointments.",
                    "Acted as the gatekeeper for the presidency, filtering legal files to suit political agendas."
                ]
            }
        ]
    },
    // --- RANK 5 ---
    {
        id: "ghassan-oueidat",
        name: "Ghassan Oueidat",
        tag: "THE PROTECTOR",
        role: "Cassation Public Prosecutor",
        image: "/houseOfCards/fiveOfSpades.webp",
        suit: "Spades",
        rank: "5",
        summary: "The highest-ranking prosecutor who dealt the final blow to the Beirut Port investigation. In an unprecedented move, he charged the judge investigating him (Tarek Bitar) and ordered the release of all 17 detainees connected to the blast, effectively ending accountability for the crime.",
        quote: "In the palace of justice, the prosecutor rules, not the law.",
        sections: [
            {
                title: "THE COUP AGAINST JUSTICE",
                content: [
                    "Issued a circular ordering security forces not to execute Judge Bitar's warrants, crippling the investigation.",
                    "Recused himself from the case due to family ties to a charged minister, then returned to crush the probe when it targeted his allies."
                ]
            },
            {
                title: "SYSTEMIC IMPUNITY",
                content: [
                    "His release of all port blast detainees was described by legal experts as a 'coup' against the judicial system.",
                    "Represents the judiciary's total subservience to the political establishment."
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
        summary: "A key figure in the Marada Movement, he served as Minister of Public Works when the ammonium nitrate was stored at the port. He was sanctioned by the US Treasury for channeling state funds to Hezbollah and engaging in corruption.",
        quote: "Public works for private gains.",
        sections: [
            {
                title: "US SANCTIONS",
                content: [
                    "Sanctioned by the OFAC for providing 'material support' to Hezbollah and ensuring the party received government contracts.",
                    "Accused of prioritizing party loyalty over public safety, ignoring warnings about explosive materials at the port."
                ]
            },
            {
                title: "PORT RESPONSIBILITY",
                content: [
                    "Charged with negligence by the judicial investigator for failing to secure the port despite knowing of the danger.",
                    "Refused to appear for questioning, protected by the 'immunity' granted by his political allies."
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
        summary: "A long-serving security chief who operated in the shadows during critical periods of instability. His tenure saw the rise of extremist groups and complex security challenges. Like many in the security apparatus, he maintained the delicate balance between state duties and sectarian red lines.",
        quote: "Intelligence is knowing what to ignore.",
        sections: [
            {
                title: "THE SECURITY BLACK BOX",
                content: [
                    "Managed the army's intelligence wing during the spillover of the Syrian war into Lebanon.",
                    "Criticized for the opacity of intelligence operations and the handling of Islamist detainees."
                ]
            },
            {
                title: "SURVIVING THE PURGES",
                content: [
                    "Navigated the treacherous political landscape to retain influence even after leaving office.",
                    "Represents the 'Deep State' security architecture that remains constant regardless of who is in government."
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
        summary: "Succeeded Edmond Fadel as intelligence chief. His appointment was a subject of fierce political tug-of-war, highlighting how even sensitive security posts are divvied up like spoils of war. He continued the policy of 'security by consensus' rather than strict law enforcement.",
        quote: "Security is a negotiated settlement.",
        sections: [
            {
                title: "POLITICAL APPOINTMENT",
                content: [
                    "His rise to the top of military intelligence was brokered by political deal-making rather than pure meritocracy.",
                    "Operated under the constraints of the 'sectarian balance' that prevents the army from confronting major militias."
                ]
            },
            {
                title: "MANAGING CHAOS",
                content: [
                    "Oversaw security during the height of the refugee crisis and border tensions.",
                    "Accused by activists of monitoring civil society movements rather than focusing solely on external threats."
                ]
            }
        ]
    },
    {
        id: "najah-wakim",
        name: "Najah Wakim",
        tag: "THE ORIGINAL WHISTLEBLOWER",
        role: "Former MP / Author",
        image: "/houseOfCards/fourOfHearts.webp",
        suit: "Hearts",
        rank: "4",
        summary: "A veteran parliamentarian who wrote the seminal book 'Black Hands' (Al Ayadi Al Sawda) in the late 90s, documenting the corruption of the Hariri era when it was dangerous to do so. While controversial for his regional alignments, his early warnings about the debt-based economy and state looting proved fiercely accurate decades later.",
        quote: "I told you so thirty years ago.",
        sections: [
            {
                title: "THE BLACK HANDS",
                content: [
                    "Author of the best-selling book that first exposed the systemic looting of the state treasury by the post-war militia-business alliance.",
                    "Faced immense political pressure and legal threats for naming names when the 'reconstruction' myth was at its peak."
                ]
            },
            {
                title: "THE ETERNAL OPPOSITION",
                content: [
                    "A consistent critic of the 'Harirism' economic model that relied on high interest rates and debt.",
                    "His marginalization by the mainstream political class highlights how the system purges those who attack its financial roots."
                ]
            }
        ]
    },

    {
        id: "wafic-safa",
        name: "Wafic Safa",
        tag: "THE FIXER",
        role: "Hezbollah Security Official",
        image: "/houseOfCards/fourOfDiamonds.webp",
        suit: "Diamonds",
        rank: "4",
        summary: "The head of Hezbollah's Liaison and Coordination Unit. He is the party's main channel to the Lebanese state and foreign diplomats. Sanctioned by the US, he is infamous for allegedly threatening the Port Blast judge, Tarek Bitar, right inside the Palace of Justice.",
        quote: "We will uproot you.",
        sections: [
            {
                title: "THREATENING JUSTICE",
                content: [
                    "Allegedly sent a message to Judge Bitar: 'We will uproot you,' a threat that preceded the suspension of the investigation.",
                    "Acts as the enforcer who ensures that state institutions do not cross the party's red lines."
                ]
            },
            {
                title: "SANCTIONED INTERMEDIARY",
                content: [
                    "Sanctioned by the US Treasury for exploiting Lebanon's ports and borders to smuggle contraband.",
                    "Controls the 'parallel customs' that allows the party to bypass state taxes and oversight."
                ]
            }
        ]
    },

    // --- RANK 3 ---
    {
        id: "sobhi-tabbara",
        name: "Sobhi Tabbara",
        tag: "THE STATE'S LAWYER",
        role: "Legal Advisor / Attorney",
        image: "/houseOfCards/threeOfClubs.webp",
        suit: "Clubs",
        rank: "3",
        summary: "A prominent lawyer often tasked with representing the state in its most controversial cases. He has been criticized for defending the interests of the political establishment under the guise of defending the 'State,' particularly in cases involving financial crimes and the port explosion, effectively acting as a legal shield for the regime.",
        quote: "I defend the institution, not the individual.",
        sections: [
            {
                title: "DEFENDING THE ESTABLISHMENT",
                content: [
                    "Represented the Lebanese State in legal battles against foreign companies and internal corruption probes, often prioritizing the regime's image over accountability.",
                    "His legal maneuvers are seen by critics as tactics to delay justice and bury sensitive files in endless litigation."
                ]
            },
            {
                title: "CONFLICT OF INTEREST",
                content: [
                    "Accused of navigating the fine line between private practice and public representation, serving the very officials who appointed him.",
                    "Part of the legal circle that drafts the loopholes allowing politicians to evade prosecution."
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
        summary: "The man who was everywhere. As General Security chief, he acted as a diplomat, hostage negotiator, and politician. Despite his 'clean' image, he was charged in the Port Blast investigation but refused to appear, shielded by the Ministry of Interior.",
        quote: "I am the bridge between all contradictions.",
        sections: [
            {
                title: "ABOVE THE LAW",
                content: [
                    "Issued an arrest warrant by Judge Bitar, which the Interior Minister refused to execute.",
                    "Used his diplomatic connections to market himself as indispensable to the West, buying immunity at home."
                ]
            },
            {
                title: "THE DEALMAKER",
                content: [
                    "Broker of shady deals involving oil imports and security arrangements.",
                    "His tenure solidified General Security as a political power base rather than just an administrative agency."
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
        summary: "The technocrat who presided over the default and the explosion. Diab claimed to be fighting corruption but ended up as a shield for the ruling class. He is the first PM to be charged with negligence in the port case, a charge he dismisses as politically motivated targeting of the Sunni position.",
        quote: "I did not know the danger.",
        sections: [
            {
                title: "THE DEFAULT",
                content: [
                    "Oversaw the first sovereign default in Lebanon's history without a backup plan, accelerating the currency's freefall.",
                    "His government was paralyzed by the very parties that appointed him."
                ]
            },
            {
                title: "PORT NEGLIGENCE",
                content: [
                    "Admitted to knowing about the ammonium nitrate prior to the blast but 'forgot' or was told it was safe.",
                    "Resigned in the wake of the explosion but continued as caretaker PM, doing little to address the crisis."
                ]
            }
        ]
    },
    {
        id: "rakan-nasreddine",
        name: "Rakan Nasreddine",
        tag: "THE BUREAUCRAT",
        role: "Public Official",
        image: "/houseOfCards/threeOfSpades.webp",
        suit: "Spades",
        rank: "3",
        summary: "A figure representing the mid-level bureaucracy that enables the system's dysfunction. Often cited in proposed government lineups or administrative roles, figures like him represent the 'technocratic facade' used to cover political quotas.",
        quote: "I just follow the regulations.",
        sections: [
            {
                title: "THE COG IN THE MACHINE",
                content: [
                    "Represents the thousands of civil servants appointed through sectarian quotas rather than merit.",
                    "Part of the administrative state that processes corruption rather than preventing it."
                ]
            },
            {
                title: "SILENT COMPLICITY",
                content: [
                    "Operates in the background, ensuring the paperwork for the corrupt deals is technically correct.",
                    "The banality of evil in administrative form."
                ]
            }
        ]
    },

    // --- RANK 2 ---
    {
        id: "imad-ousman",
        name: "Imad Ousman",
        tag: "THE PROTECTED GENERAL",
        role: "Director General of ISF",
        image: "/houseOfCards/twoOfSpades.webp",
        suit: "Spades",
        rank: "2",
        summary: "Head of the Internal Security Forces. He famously refused to execute the arrest warrant against Riad Salameh, physically blocking State Security from entering Salameh's home. He represents the security forces acting as private guards for the elite.",
        quote: "I take my orders from politics, not judges.",
        sections: [
            {
                title: "BLOCKING JUSTICE",
                content: [
                    "Personally intervened to prevent the arrest of the Central Bank Governor, citing 'instability'.",
                    "Prosecuted by Judge Ghada Aoun for obstruction of justice, but shielded by the Prime Minister."
                ]
            },
            {
                title: "SECTARIAN LOYALTY",
                content: [
                    "His loyalty to the Future Movement often superseded his duty to the judiciary.",
                    "Transformed the ISF into a partisan tool in the political battles."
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
        summary: "The former Army Commander who was indicted for illicit enrichment. Investigators found millions of dollars in his bank accounts that could not be explained by his official salary. He symbolizes the corruption that even reached the military, the country's most trusted institution.",
        quote: "The uniform did not protect the integrity.",
        sections: [
            {
                title: "ILLICIT ENRICHMENT",
                content: [
                    "One of eight retired officers charged with accumulating vast wealth through corrupt means.",
                    "Allegedly used his position to secure contracts and favors for associates."
                ]
            },
            {
                title: "EROSION OF TRUST",
                content: [
                    "His indictment shook the public's faith in the military establishment.",
                    "Proved that the 'corruption virus' had infected the security sector deeply."
                ]
            }
        ]
    },
    {
        id: "abdel-rahman-mabsout",
        name: "Abdel Rahman Mabsout",
        tag: "THE TERRORIST",
        role: "ISIS Operative",
        image: "/houseOfCards/twoOfClubs.webp",
        suit: "Clubs",
        rank: "2",
        status: "deceased",
        summary: "The lone wolf terrorist who attacked Tripoli in 2019. A former ISIS member who had been detained and released, his rampage exposed the failures of the judicial and rehabilitation systems. He represents the violent blowback of the state's security failures.",
        quote: "The system creates its own monsters.",
        sections: [
            {
                title: "SECURITY FAILURE",
                content: [
                    "Released from prison despite known extremist ties, only to launch a deadly attack months later.",
                    "His case highlighted the lack of coordination and the revolving door of Lebanese prisons."
                ]
            },
            {
                title: "THE VIOLENT END",
                content: [
                    "Killed four security personnel before blowing himself up.",
                    "A grim reminder of the radicalization festering in the country's neglected peripheries."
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
        quote: "Expect the worst, and it will still surprise you.",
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
        quote: "Sovereignty is a myth.",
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