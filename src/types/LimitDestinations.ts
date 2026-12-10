export interface LimitDestinations {
  accountIds?: string[];
  addressBookRecordIds?: string[];
  toAccounts?: boolean;
  toAddressBook?: boolean;
  toExternalAddresses?: boolean;
  toFirstTimeRecipients?: boolean;
  toHighRiskRecipients?: boolean;
}
