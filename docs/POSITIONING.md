TRACELOOP · POSITIONING, ONE PAGE
Written 29 December 2026. This is the sheet the page, the README and the pitch are all
measured against. If a sentence elsewhere disagrees with this file, this file wins, or it
gets changed here first.

------------------------------------------------------------------------
1 · MARKET
------------------------------------------------------------------------
United Kingdom only, for now. Brokers and freight forwarders: companies that arrange the
shipping, not the companies whose goods move.

Consequences, and they are not negotiable while that stays true:
  Every price a customer sees is in sterling. No dollar sign on the page, at all.
  No US lane table, no US list price, no "US desk" card.
  A US launch is a deliberate decision, taken here first, and it would put a market
  switch above the price tabs and a dollar list behind it. It is not a drift fix.

------------------------------------------------------------------------
2 · WHO PAYS
------------------------------------------------------------------------
The customer service lead at a UK broker or forwarder. The person who owns the customer
relationship and who currently answers "where is my load?" with a guess.

Not the dispatcher. The dispatcher feels the pain; the desk that owns the customer signs
the invoice.

------------------------------------------------------------------------
3 · THE JOB, IN ONE SENTENCE
------------------------------------------------------------------------
Message drivers on the chat apps they already use, turn their casual replies into arrival
times, and give the customer an answer that is on the record.

------------------------------------------------------------------------
4 · WHAT THE LOOP DOES, IN ORDER
------------------------------------------------------------------------
  1  A "where is my load?" email lands in Gmail, or the load sits in a Google Sheet.
  2  A polite check-in goes to the driver on WhatsApp or Telegram, the app they already
     use, in their language.
  3  The reply is parsed, however casual: "just past Birmingham, 45 minutes out".
  4  The row updates in Google Sheets, #ops is told if the load is late, and a customer
     email is drafted in Gmail.

The parse is the product. One parser, `shared/parse.js`, runs in the page and on the
server, so the demo and the deployed loop cannot drift apart.

------------------------------------------------------------------------
5 · THE ONE RULE THAT OUTRANKS THE PITCH
------------------------------------------------------------------------
A person presses send. The draft waits for approval and TRACELOOP_AUTO_SEND stays off
until the customer switches it on.

So no material may say the agent "handles the chase alone", "sends the update", or
"answers the customer". It does the chasing, the parsing, the row, the alert and the
draft. Dawn signs it.

------------------------------------------------------------------------
6 · PRICE, UK, STERLING
------------------------------------------------------------------------
  Starter            £239 a month, or £1,500 a year, up to 300 loads
  Pro                £499 a month, or £2,500 a year, up to 500 loads,
                     for a team of up to 5 members
  Bigger operations  Quoted per desk. No figure is published, because that desk is
                     priced on load volume.

The yearly figures are stated with their saving, not a percentage:
  239 x 12 = 2,868, so £1,500 saves £1,368 a year.
  499 x 12 = 5,988, so £2,500 saves £3,488 a year.

No per message fee at any size. The price is the customer's cost, never the seller's cost
to run.

------------------------------------------------------------------------
7 · NOTHING ON THE PAGE CLAIMS
------------------------------------------------------------------------
  a plan, a licence or a metric
  a customer, a logo, a testimonial
  a saved hour, a saved percentage, an accuracy figure
  a price that has not been published here
  a dollar figure of any kind

Harding Freight is fictional, TRL 4482 is invented, and every load in the demo is stamped
DEMO. Free-tier limits are stated with the date they were read, and they live in the brief
and the runbook, not on the page.

------------------------------------------------------------------------
8 · THE STACK, AS SOLD
------------------------------------------------------------------------
Gmail, Google Sheets, WhatsApp, Telegram, Slack or Teams, on free tiers, with the keys held
server side in Vercel. The page needs nothing to run; the loop needs keys.

------------------------------------------------------------------------
9 · WHERE THIS IS ENFORCED
------------------------------------------------------------------------
  index.html          act 5 carries these prices and no others
  assets/js/engine.js the Monthly and Annual buttons swap the card sets whole
  README.md           section 5 repeats the price line
  scrollcraft/builds/traceloop/BRIEF.md   sections 21 to 23, the design record
  docs/INSTRUCTION-LOG.md                 I22 (sterling only), I23 (the switch), I24 (this)

Places that still carry the older two-market text are history: the earlier sections of the
brief, the earlier entries of the log, and any description written before I22. They are
kept because they record what was decided at the time, not because they are still for sale.
