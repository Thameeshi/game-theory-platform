import React from 'react';
import { GuessTwoThirdsGame } from './GuessTwoThirdsGame';
import { CanteenMeetupGame } from './CanteenMeetupGame';
import { PenaltyShootoutGame } from './PenaltyShootoutGame';
import { ShareOrStealGame } from './ShareOrStealGame';
import { TitForTatTournamentGame } from './TitForTatTournamentGame';
import { CoinRaceGame } from './CoinRaceGame';
import { UltimatumGame } from './UltimatumGame';
import { PriceWarGame } from './PriceWarGame';
import { SealedBidAuctionGame } from './SealedBidAuctionGame';
import { GuardTheServersGame } from './GuardTheServersGame';

export function GameRenderer({ slug }: { slug: string }) {
  switch (slug) {
    case 'guess-two-thirds':
      return <GuessTwoThirdsGame />;
    case 'canteen-meetup':
      return <CanteenMeetupGame />;
    case 'penalty-shootout':
      return <PenaltyShootoutGame />;
    case 'share-or-steal':
      return <ShareOrStealGame />;
    case 'tit-for-tat-tournament':
      return <TitForTatTournamentGame />;
    case 'coin-race':
      return <CoinRaceGame />;
    case 'ultimatum-game':
      return <UltimatumGame />;
    case 'price-war':
      return <PriceWarGame />;
    case 'sealed-bid-auction':
      return <SealedBidAuctionGame />;
    case 'guard-the-servers':
      return <GuardTheServersGame />;
    default:
      return <div className="p-6 glass-surface rounded-2xl text-sm">Simulation not found: {slug}</div>;
  }
}
