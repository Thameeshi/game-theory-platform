window.GT_QUIZZES = {
  "pretest": {
    "title": "Diagnostic Pre-Test (Week 1 — Ungraded)",
    "category": "01_Diagnostic_PreTest",
    "retakes": false,
    "timeLimitMin": 15,
    "questions": [
      { "q": "In game theory, what makes a decision 'strategic'?", "opts": ["It uses a computer", "Your best choice depends on what others choose", "It always produces a winner and a loser", "It requires calculus"], "ans": 1, "fb": "Strategic interaction exists whenever outcomes depend jointly on your choice and others' choices." },
      { "q": "Which four elements define a basic game?", "opts": ["Rules, dice, board, timer", "Players, strategies, payoffs, information", "Buyers, sellers, taxes, prices", "Nodes, loops, variables, functions"], "ans": 1, "fb": "Every game specifies players, strategies, payoffs, and information." },
      { "q": "If a strategy is 'strictly dominant', it:", "opts": ["Always beats every alternative regardless of what others do", "Only wins if players cooperate", "Never appears in business", "Always produces the fairest outcome"], "ans": 0, "fb": "A strictly dominant strategy yields a higher payoff than alternatives for every possible rival action." },
      { "q": "A Nash equilibrium occurs when:", "opts": ["Total society payoff is maximized", "No player can improve their payoff by changing only their own choice", "Both players cooperate", "Players move in strict turn order"], "ans": 1, "fb": "At a Nash equilibrium, no player has an incentive to deviate unilaterally (Nash, 1950)." },
      { "q": "Why might a goalkeeper randomly dive left or right?", "opts": ["To conserve energy", "To avoid being exploited by a predictable kicker", "Because rules require equal dives", "To create a dominant strategy"], "ans": 1, "fb": "Randomising (mixed strategy) removes the opponent's advantage from spotting patterns." },
      { "q": "In a one-shot Prisoner's Dilemma, individually rational play typically leads to:", "opts": ["Mutual cooperation", "Mutual defection (worse for both)", "Guaranteed fairness", "A tie at zero"], "ans": 1, "fb": "Because defection dominates cooperation, both defect and miss the better cooperative outcome." },
      { "q": "Playing the same Prisoner's Dilemma repeatedly with the same partner tends to:", "opts": ["Make cooperation impossible", "Encourage cooperation via reputation and future retaliation", "Eliminate all strategies", "Make payoffs irrelevant"], "ans": 1, "fb": "The 'shadow of the future' changes incentives so long-run cooperation pays." },
      { "q": "Backward induction solves a sequential game by:", "opts": ["Guessing randomly", "Starting at the end and reasoning back to the first move", "Ignoring the second mover", "Averaging all payoffs"], "ans": 1, "fb": "Backward induction prunes suboptimal moves from terminal nodes back to the root." },
      { "q": "In a second-price sealed-bid (Vickrey) auction, the winner pays:", "opts": ["Their own bid", "The second-highest bid", "The average of all bids", "Zero"], "ans": 1, "fb": "The highest bidder wins and pays the second-highest bid, incentivising truthful bidding." },
      { "q": "Why can an inferior technology standard sometimes dominate a market?", "opts": ["Strong network effects encourage users and developers to follow each other", "It is always cheaper to build", "Governments always mandate it", "Consumers prefer slower products"], "ans": 0, "fb": "Network effects create tipping and coordination lock-in around one standard." }
    ]
  },
  "q1": {
    "title": "Quiz 1: Foundations of Strategic Interaction",
    "category": "02_Week1_Quiz1",
    "retakes": true,
    "timeLimitMin": 15,
    "questions": [
      { "q": "Two software startups simultaneously choose 'Launch Early' or 'Launch Late'. In a payoff matrix (Row, Column), whose payoff appears FIRST?", "opts": ["The larger payoff", "The column player's payoff", "The row player's payoff", "The average payoff"], "ans": 2, "fb": "By standard convention, each cell lists (Row player's payoff, Column player's payoff)." },
      { "q": "Which of the following is NOT one of the four core building blocks of a game?", "opts": ["Players", "Strategies", "Payoffs", "Advertising budget"], "ans": 3, "fb": "The four building blocks are players, strategies, payoffs, and information." },
      { "q": "In game theory, saying a player is 'rational' means they:", "opts": ["Only care about money", "Always choose selfishly even if it hurts them", "Choose the best option given their beliefs about others", "Never make mistakes in real life"], "ans": 2, "fb": "Rationality means acting consistently to achieve one's goals given expectations about others." },
      { "q": "In 'Guess 2/3 of the Average' (0–100), if everyone guesses randomly with an average of 50, what is the winning guess?", "opts": ["50", "33.3", "25", "0"], "ans": 1, "fb": "Two-thirds of 50 is approximately 33.3 — one step of strategic reasoning." },
      { "q": "Which assumption separates a single-person optimization problem from a game?", "opts": ["Scarcity of time", "Presence of at least one other decision-maker whose choice affects your payoff", "Using a spreadsheet", "Having numeric outcomes"], "ans": 1, "fb": "Interdependence between multiple players' decisions defines a strategic game." }
    ]
  },
  "w2_recap": {
    "title": "Week 2 Warm-up Recap (From Week 1)",
    "category": "03_Week2_Recap",
    "retakes": true,
    "timeLimitMin": 10,
    "questions": [
      { "q": "A payoff matrix is also called the _____ form of a game.", "opts": ["Extensive", "Normal", "Recursive", "Random"], "ans": 1, "fb": "Normal (or strategic) form represents simultaneous moves as a table." },
      { "q": "What a player knows when making a choice is called the game's:", "opts": ["Information structure", "Dominant move", "Payoff cap", "Focal bias"], "ans": 0, "fb": "Information describes what each player observes before deciding." },
      { "q": "If everyone in 'Guess 2/3 of the Average' is infinitely rational and expects everyone else to be, the theoretical equilibrium is:", "opts": ["67", "33", "10", "0"], "ans": 3, "fb": "Repeatedly applying 2/3 shrinks the guess toward 0." },
      { "q": "Can a payoff represent non-monetary goals like grades, reputation, or time saved?", "opts": ["Yes — any measure of preference", "No — only cash", "Only in business games", "Only for row players"], "ans": 0, "fb": "Payoffs capture overall utility or preference, not just currency." },
      { "q": "In (6, 2), what payoff does the Column player receive?", "opts": ["6", "2", "4", "8"], "ans": 1, "fb": "The second number in the pair belongs to the Column player." }
    ]
  },
  "q2": {
    "title": "Quiz 2: Dominant Strategies & Nash Equilibrium",
    "category": "04_Week2_Quiz2",
    "retakes": true,
    "timeLimitMin": 15,
    "questions": [
      { "q": "What is a strictly dominated strategy?", "opts": ["A strategy that always earns strictly less than another strategy, whatever the rival does", "The strategy with the highest single cell", "A choice available only to the column player", "Any move that ties for best"], "ans": 0, "fb": "Strictly dominated strategies are never best responses and can be eliminated." },
      { "q": "How many pure-strategy Nash equilibria can a 2×2 coordination game like Meeting at Canteen vs Library have?", "opts": ["Always exactly one", "Multiple (e.g., two: both Canteen, or both Library)", "Always zero", "Always four"], "ans": 1, "fb": "Coordination games commonly have two pure-strategy Nash equilibria." },
      { "q": "In The Canteen Meet-up, choosing the spot everyone naturally expects without talking relies on a:", "opts": ["Mixed strategy", "Dominated strategy", "Focal point", "Threat"], "ans": 2, "fb": "Focal (Schelling) points help players coordinate on one equilibrium without communication." },
      { "q": "Using the Best-Response Matrix Tool, a cell is a pure-strategy Nash equilibrium when:", "opts": ["It has the highest sum of payoffs", "It is a best response for BOTH players simultaneously", "Only one player likes it", "It lies on the top row"], "ans": 1, "fb": "Mutual best responses mean neither player wants to switch alone." },
      { "q": "Which statement about Nash equilibrium is TRUE?", "opts": ["Every Nash equilibrium is always best for the group", "A dominant-strategy equilibrium is always a Nash equilibrium", "Two players must cooperate to reach it", "It only works with identical payoffs"], "ans": 1, "fb": "If both players play dominant strategies, neither wants to deviate — so it is also a Nash equilibrium." },
      { "q": "Why is it hard for a friend group to abandon a widely used messaging app even if another app is slightly nicer?", "opts": ["It is a two-equilibrium lock-in where switching alone lowers payoff", "Apps prohibit deletion", "The new app lacks colours", "No one understands technology"], "ans": 0, "fb": "Unilateral switching loses connection with the group, keeping the existing equilibrium stable." }
    ]
  },
  "q3": {
    "title": "Quiz 3: Mixed Strategies",
    "category": "05_Week3_Quiz3",
    "retakes": true,
    "timeLimitMin": 15,
    "questions": [
      { "q": "In Penalty Shootout (matching game), why is there NO pure-strategy Nash equilibrium?", "opts": ["No matter what pure side you pick, the opponent wants to change", "Goals are worth zero", "There are too many rounds", "Payoffs are missing"], "ans": 0, "fb": "Every pure pair leaves one player wishing they had switched — creating a cycle." },
      { "q": "What is the main goal of playing a mixed strategy in a symmetric game like Matching Pennies?", "opts": ["Score maximum points every single round", "Remain unpredictable so the opponent cannot exploit patterns", "Always confuse yourself", "Force a cooperative truce"], "ans": 1, "fb": "Mixing at the right frequency (1/2, 1/2 here) neutralises opponent prediction." },
      { "q": "If a kicker shoots Left 80% of the time and Right 20%, a smart goalkeeper should:", "opts": ["Dive Left 100% of the time", "Dive Right 100% of the time", "Dive 50/50", "Alternate L-R-L-R"], "ans": 0, "fb": "Against a biased pure opponent, the best response is to exploit the higher-frequency side." },
      { "q": "Which real-world IT problem closely mirrors Penalty Shootout's logic?", "opts": ["Sorting an array", "Scheduling random security audits or decoy honeypots against hackers", "Renaming a folder", "Installing fonts"], "ans": 1, "fb": "Defenders randomise limited checks so attackers cannot predict unprotected times/targets." },
      { "q": "In a mixed-strategy Nash equilibrium, players pick probabilities that make the opponent:", "opts": ["Angry", "Indifferent between their pure actions", "Guaranteed to win", "Play only one move"], "ans": 1, "fb": "Indifference prevents the opponent from gaining by shifting to any single pure strategy." }
    ]
  },
  "midtest": {
    "title": "Mid-Course Test (Weeks 1–4 — 10%, 45 min, 1 Attempt)",
    "category": "06_Week4_MidCourseTest",
    "retakes": false,
    "timeLimitMin": 45,
    "questions": [
      { "q": "Which tuple correctly represents the four elements of a game?", "opts": ["(Players, Strategies, Payoffs, Information)", "(Buyers, Prices, Costs, Profit)", "(Input, Process, Output, Storage)", "(State, Loop, Branch, Return)"], "ans": 0, "fb": "Players, strategies, payoffs, and information form the foundation." },
      { "q": "In a normal-form matrix, cell (3, 7) gives the Row player:", "opts": ["7", "3", "10", "4"], "ans": 1, "fb": "Row player payoff comes first." },
      { "q": "Which game illustrates 'thinking ahead' by eliminating dominated beliefs about others?", "opts": ["Guess 2/3 of the Average", "Solo crossword", "Coin toss alone", "Typing speed test"], "ans": 0, "fb": "Guess 2/3 tests iterated reasoning about rival beliefs." },
      { "q": "If Action A always yields a strictly lower payoff than Action B regardless of rival choice, Action A is:", "opts": ["Dominant", "Strictly dominated", "Mixed", "Cooperative"], "ans": 1, "fb": "Strictly dominated actions should never be played by a rational agent." },
      { "q": "A pure-strategy Nash equilibrium guarantees:", "opts": ["Highest total welfare", "No unilateral profitable deviation", "Equal payoffs", "Zero conflict"], "ans": 1, "fb": "Nash stability focuses on unilateral deviations." },
      { "q": "The Canteen Meet-up game mainly demonstrates:", "opts": ["Backward induction", "Coordination and focal points", "Auction shading", "Repeated punishment"], "ans": 1, "fb": "Players align on an obvious spot without communication." },
      { "q": "A game with two pure Nash equilibria is challenging because players must:", "opts": ["Avoid matrices", "Coordinate on which equilibrium to target", "Always defect", "Remove all payoffs"], "ans": 1, "fb": "Without communication, mismatching causes coordination failure." },
      { "q": "In Matching Pennies, the equilibrium strategy is to play Heads with probability:", "opts": ["0", "1/4", "1/2", "1"], "ans": 2, "fb": "50/50 leaves the opponent indifferent." },
      { "q": "Why does an adaptive goalkeeper defeat a kicker who alternates L-R-L-R?", "opts": ["Deterministic patterns are predictable and exploitable", "Alternating is illegal", "Goalkeepers move faster", "Random kicks score less"], "ans": 0, "fb": "Strict alternation is 100% predictable once spotted." },
      { "q": "In Share or Steal (5,5 / 1,1 / 8,0), the unique Nash equilibrium in a single round is:", "opts": ["(Share, Share)", "(Steal, Steal)", "(Share, Steal)", "(Steal, Share)"], "ans": 1, "fb": "Steal dominates Share for both players (8>5 and 1>0)." },
      { "q": "Which payoff ordering defines a Prisoner's Dilemma (T=temptation, R=reward, P=punishment, S=sucker)?", "opts": ["R > T > P > S", "T > R > P > S", "P > R > T > S", "S > P > R > T"], "ans": 1, "fb": "T > R > P > S creates the tension between private gain and mutual benefit." },
      { "q": "What makes the Prisoner's Dilemma a 'dilemma'?", "opts": ["It has no matrix", "Mutual defection is the Nash equilibrium even though mutual cooperation is better for both", "Players cannot understand numbers", "There are three players"], "ans": 1, "fb": "Individual incentives conflict directly with collective welfare." },
      { "q": "Which of these is a valid 'payoff changer' for reducing free-riding in group assignments?", "opts": ["Removing grades", "Individual peer accountability & milestone checks", "Ignoring late submissions", "Hiding who wrote each part"], "ans": 1, "fb": "Accountability reduces the reward to shirking and improves cooperation." },
      { "q": "McMahon (2011) warned that classroom games alone can underperform when teaching:", "opts": ["Intuition", "Factual or definitional knowledge", "Engagement", "Teamwork"], "ans": 1, "fb": "That is why this course pairs every game with video explanations, notes, and quizzes." },
      { "q": "A hostel where every student streams 4K video at peak hour causing slow speeds for all is closest to:", "opts": ["A Tragedy of the Commons / Prisoner's Dilemma", "A second-price auction", "A sequential coin race", "A pure focal point"], "ans": 0, "fb": "Overusing shared bandwidth resembles a multi-player Prisoner's Dilemma." }
    ]
  },
  "q4": {
    "title": "Quiz 4: Repeated Games & Reputation",
    "category": "07_Week5_Quiz4",
    "retakes": true,
    "timeLimitMin": 15,
    "questions": [
      { "q": "In Axelrod's computer tournaments, which simple strategy became famous for winning overall?", "opts": ["Always Defect", "Tit-for-Tat", "Random", "Always Cooperate"], "ans": 1, "fb": "Tit-for-Tat starts nice, mirrors the partner's last move, and forgives immediately." },
      { "q": "What does 'the shadow of the future' mean in repeated games?", "opts": ["Fear of dark rooms", "The value placed on future interactions that deters cheating today", "Past losses that cannot change", "Random scoring noise"], "ans": 1, "fb": "High likelihood of meeting again increases the long-term payoff of cooperation." },
      { "q": "Which is NOT one of the four qualities Axelrod linked to successful repeated-game strategies?", "opts": ["Nice (never defect first)", "Retaliatory (punish defection)", "Vengeful forever (never forgive)", "Clear (easy to read)"], "ans": 2, "fb": "Successful strategies are FORGIVING, not permanently vengeful." },
      { "q": "Why does 'Always Cooperate' often lose badly in mixed tournaments?", "opts": ["It gets exploited continuously by Always Defect", "It breaks tournament rules", "It scores 0 against itself", "It is too complex"], "ans": 0, "fb": "Without retaliation, exploitative strategies farm points from it." },
      { "q": "When a software vendor expects a 5-year contract renewal rather than a 1-time sale, incentives shift toward:", "opts": ["Cutting quality immediately", "Delivering reliable support to build trust and reputation", "Hiding bugs permanently", "Ignoring client tickets"], "ans": 1, "fb": "Long horizons reward reputation and mutual cooperation." },
      { "q": "Why can Forgiving Tit-for-Tat outperform strict Tit-for-Tat in noisy environments?", "opts": ["It breaks accidental retaliation loops caused by one mistake", "It defects every round", "It ignores cooperation completely", "It only plays once"], "ans": 0, "fb": "Occasional forgiveness stops two cooperators from getting trapped alternating C-D forever." }
    ]
  },
  "q5": {
    "title": "Quiz 5: Sequential Games & Backward Induction",
    "category": "08_Week6_Quiz5",
    "retakes": true,
    "timeLimitMin": 15,
    "questions": [
      { "q": "Which diagram is used to represent sequential games (moves made in order)?", "opts": ["Pie chart", "Game tree (extensive form)", "Scatter plot", "Bar chart"], "ans": 1, "fb": "Game trees show decision order, branches, and terminal payoffs." },
      { "q": "Backward induction starts analysing a game tree from the:", "opts": ["First move at the root", "Final decision nodes near the end payoffs", "Middle branch", "Random node"], "ans": 1, "fb": "Solve from the end back to the start to find optimal sequential moves." },
      { "q": "In the 9-coin Coin Race (pick 1 or 2, last coin wins), which player wins under optimal play?", "opts": ["Second mover (always leaves multiples of 3)", "First mover", "Always a draw", "Depends on coin colour"], "ans": 0, "fb": "Because 9 is a multiple of 3, the second mover can always mirror 3−k to leave 6, 3, then 0!" },
      { "q": "When is an incumbent telecom's threat of a costly price war considered NON-credible?", "opts": ["When fighting hurts the incumbent more than sharing the market after entry occurs", "When advertised on TV", "When the CEO says it loudly", "Whenever rivals are smaller"], "ans": 0, "fb": "If carrying out the threat lowers your own payoff at that node, rational rivals ignore it." },
      { "q": "In the standard Ultimatum Game (split 10), pure money-maximising backward induction predicts:", "opts": ["5 and 5", "9 and 1 (proposer keeps almost all, responder accepts > 0)", "0 and 10", "Rejection of every offer"], "ans": 1, "fb": "Real humans often reject unfair offers due to fairness norms — a great model limit!" },
      { "q": "How can a firm make an otherwise non-credible commitment credible?", "opts": ["By saying 'trust me'", "Through binding contracts, sunk investments, or irreversible capacity limits", "By removing payoffs", "By hiding the game tree"], "ans": 1, "fb": "Strategic commitment changes your own future payoffs so following through becomes optimal." }
    ]
  },
  "q6": {
    "title": "Quiz 6: Pricing, Auctions & Negotiation",
    "category": "09_Week7_Quiz6",
    "retakes": true,
    "timeLimitMin": 15,
    "questions": [
      { "q": "Two competing mobile data providers repeatedly cutting prices to steal customers closely mirrors:", "opts": ["The Prisoner's Dilemma", "The Coin Race", "Pure coordination", "A lottery"], "ans": 0, "fb": "Both prefer high prices together, yet each has a temptation to undercut." },
      { "q": "In a First-Price Sealed-Bid auction with private value LKR 10M, a rational bidder typically bids:", "opts": ["More than 10M", "Slightly LESS than 10M (bid shading)", "Exactly 0", "Exactly 20M"], "ans": 1, "fb": "Bidding 10M yields zero surplus if you win; shading leaves profit margin." },
      { "q": "In a Second-Price Sealed-Bid (Vickrey) auction, what is the best bidding strategy for private value V?", "opts": ["Bid V/2", "Bid your true value V", "Bid 2V", "Bid randomly"], "ans": 1, "fb": "Because your bid only decides IF you win (not what you pay), bidding true value V is weakly dominant." },
      { "q": "In negotiation, what does BATNA stand for?", "opts": ["Best Alternative To a Negotiated Agreement", "Bid Auction Total Net Amount", "Basic Agreement Template for New Agents", "Balanced Average Trade Net Asset"], "ans": 0, "fb": "A strong BATNA sets your walk-away point and strengthens bargaining leverage." },
      { "q": "Why might a university IT unit prefer a sealed-bid tender over accepting the first vendor quote?", "opts": ["Competition forces vendors closer to true cost, reducing buyer overpayment", "It takes zero effort", "It guarantees only one vendor applies", "It eliminates software bugs"], "ans": 0, "fb": "Sealed competition improves price discovery and bargaining power." },
      { "q": "In a role-play where buyer and vendor share private briefs, revealing your maximum budget immediately usually:", "opts": ["Reduces your bargaining surplus", "Doubles your BATNA", "Prevents any deal", "Creates a mixed equilibrium"], "ans": 0, "fb": "Exposing your walk-away limit lets the other side capture most of the surplus." }
    ]
  },
  "posttest": {
    "title": "Post-Test (Week 8 — Ungraded Pilot Comparison)",
    "category": "10_Diagnostic_PostTest",
    "retakes": false,
    "timeLimitMin": 15,
    "questions": [
      { "q": "An IT team decides whether to patch a server while hackers decide whether to exploit it. Why is this a game?", "opts": ["Both outcomes depend on what the other side chooses", "Only one side has a computer", "Payoffs are always equal", "There are no strategies"], "ans": 0, "fb": "Strategic interdependence defines the interaction." },
      { "q": "Which representation works best for analysing a vendor responding after a buyer announces a tender?", "opts": ["Game tree (extensive form)", "Unlabelled matrix only", "Pie chart", "Word cloud"], "ans": 0, "fb": "Sequential moves are modelled clearly using a game tree." },
      { "q": "Eliminating strictly dominated strategies helps analysts:", "opts": ["Narrow down realistic rational outcomes", "Add more players", "Remove payoffs", "Force mixed strategies"], "ans": 0, "fb": "Dominated actions are never chosen by rational players." },
      { "q": "Two cloud teams picking incompatible API formats accidentally exemplify:", "opts": ["A coordination failure across multiple equilibria", "A second-price auction", "Tit-for-Tat", "Backward induction"], "ans": 0, "fb": "Mismatched standards lose mutual compatibility benefits." },
      { "q": "In 'Guard the Servers', why shouldn't the patrol guard ONLY the highest-value server 100% of the time?", "opts": ["An adaptive attacker will reliably strike unguarded servers", "High-value servers cannot be attacked", "Patrols score negative points", "All servers are identical"], "ans": 0, "fb": "Predictable defence invites guaranteed attacks on softer targets." },
      { "q": "What changes a one-shot Prisoner's Dilemma into a cooperative equilibrium?", "opts": ["Indefinite repetition and reputation ('shadow of the future')", "Hiding all payoffs", "Removing one player", "Banning communication forever"], "ans": 0, "fb": "Repeated interaction supports conditional cooperation such as Tit-for-Tat." },
      { "q": "A strategy that starts by cooperating, retaliates against defection, and forgives once the partner cooperates again is:", "opts": ["Always Defect", "Tit-for-Tat", "Pure Random", "Dominated"], "ans": 1, "fb": "Tit-for-Tat embodies nice, retaliatory, forgiving, and clear play." },
      { "q": "Checking whether a competitor's entry-deterring threat hurts the competitor itself tests:", "opts": ["Credibility via backward induction", "Bid shading", "Focal points", "Mixed fractions"], "ans": 0, "fb": "Non-credible threats fail backward induction." },
      { "q": "Which auction format encourages bidders with private values to submit their true valuation?", "opts": ["Second-price sealed-bid (Vickrey) auction", "First-price sealed-bid auction", "Unannounced tender", "Random draw"], "ans": 0, "fb": "Paying the second-highest bid makes truthful bidding weakly dominant." },
      { "q": "A strong strategic recommendation using game theory should always include:", "opts": ["A note on what the simplified model leaves out or assumes", "Only buzzwords", "No alternative view", "A claim of 100% certainty"], "ans": 0, "fb": "Explicitly naming model limitations shows extended-abstract (SOLO) reasoning." }
    ]
  }
};
