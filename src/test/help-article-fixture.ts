/*
 * A real help article for tests and stories: "Put your rates on your website", exactly as help-content v0.2.0's build
 * (P-2) emits it for pathfinder-pro (built locally from tag v0.2.0 @ 391155e5, 2026-12-10). Its pictures are all
 * stand-ins with no picture yet (desktop: null), as in the real bundle; `withPictures` swaps in pictures for the tests
 * that need them. Typed from @rello-platform/help-content (never redeclared).
 */
import type { HelpArticle, HelpGlossaryTerm, HelpImage, HelpPlan } from "@rello-platform/help-content";

export const FIXTURE_ARTICLE: HelpArticle = {
  "audience": "everyone",
  "body": [
    {
      "c": [
        {
          "items": [
            [
              {
                "t": "text",
                "v": "Turn on at least one lender on "
              },
              {
                "c": [
                  {
                    "t": "text",
                    "v": "My Rates"
                  }
                ],
                "t": "strong"
              },
              {
                "t": "text",
                "v": ". Until a lender is on, the preview can't show your rates."
              }
            ],
            [
              {
                "t": "text",
                "v": "Have a way to change your website. That might be your website builder (such as WordPress, Wix or Squarespace), or the person who runs your site."
              }
            ],
            [
              {
                "t": "text",
                "v": "Have the web address where borrowers apply. Your button will send them there."
              }
            ]
          ],
          "t": "ul"
        }
      ],
      "kind": "before-you-start",
      "t": "callout"
    },
    {
      "c": [
        {
          "t": "text",
          "v": "Steps"
        }
      ],
      "id": "steps",
      "t": "h2"
    },
    {
      "items": [
        {
          "body": [
            {
              "c": [
                {
                  "t": "text",
                  "v": "Click your name in the top right corner. In the menu that opens, choose "
                },
                {
                  "t": "ui",
                  "v": "Rate Widget"
                },
                {
                  "t": "text",
                  "v": "."
                }
              ],
              "t": "p"
            }
          ],
          "shotId": "pfp.account-menu.open",
          "title": "Open the Rate Widget page"
        },
        {
          "body": [
            {
              "c": [
                {
                  "t": "text",
                  "v": "Press "
                },
                {
                  "t": "ui",
                  "v": "+ New rate widget"
                },
                {
                  "t": "text",
                  "v": ". Already have one? Press "
                },
                {
                  "t": "ui",
                  "v": "Edit"
                },
                {
                  "t": "text",
                  "v": " on it instead. Every widget saves by itself while you work."
                }
              ],
              "t": "p"
            }
          ],
          "shotId": "pfp.rate-widget.list",
          "title": "Start a new widget"
        },
        {
          "body": [
            {
              "c": [
                {
                  "t": "text",
                  "v": "Press a preset, such as "
                },
                {
                  "t": "ui",
                  "v": "Most Popular"
                },
                {
                  "t": "text",
                  "v": " or "
                },
                {
                  "t": "ui",
                  "v": "First-Time Buyers"
                },
                {
                  "t": "text",
                  "v": ". Or pick your own with "
                },
                {
                  "t": "ui",
                  "v": "+ Add a loan"
                },
                {
                  "t": "text",
                  "v": ". Then press "
                },
                {
                  "t": "ui",
                  "v": "Next: Look ›"
                },
                {
                  "t": "text",
                  "v": "."
                }
              ],
              "t": "p"
            }
          ],
          "shotId": "pfp.rate-widget.loans",
          "title": "Pick the loans to show"
        },
        {
          "body": [
            {
              "c": [
                {
                  "t": "text",
                  "v": "Choose how your rates sit on the page: "
                },
                {
                  "t": "ui",
                  "v": "Table"
                },
                {
                  "t": "text",
                  "v": ", "
                },
                {
                  "t": "ui",
                  "v": "Tiles"
                },
                {
                  "t": "text",
                  "v": ", "
                },
                {
                  "t": "ui",
                  "v": "Rounded"
                },
                {
                  "t": "text",
                  "v": ", "
                },
                {
                  "t": "ui",
                  "v": "Stack"
                },
                {
                  "t": "text",
                  "v": ", "
                },
                {
                  "t": "ui",
                  "v": "Strip"
                },
                {
                  "t": "text",
                  "v": " or "
                },
                {
                  "t": "ui",
                  "v": "Ticker"
                },
                {
                  "t": "text",
                  "v": ". The preview changes as you click. Then press "
                },
                {
                  "t": "ui",
                  "v": "Next: Colors ›"
                },
                {
                  "t": "text",
                  "v": ", pick your colors, and press "
                },
                {
                  "t": "ui",
                  "v": "Next: Buttons ›"
                },
                {
                  "t": "text",
                  "v": "."
                }
              ],
              "t": "p"
            }
          ],
          "shotId": "pfp.rate-widget.look",
          "title": "Pick a look"
        },
        {
          "body": [
            {
              "c": [
                {
                  "t": "text",
                  "v": "Under "
                },
                {
                  "t": "ui",
                  "v": "Button under your rates"
                },
                {
                  "t": "text",
                  "v": ", type the button words (for example, Apply now) and the web address where borrowers apply. The button stays off until you fill it in. Press "
                },
                {
                  "t": "ui",
                  "v": "Next: Points ›"
                },
                {
                  "t": "text",
                  "v": ". Points is optional, so you can press "
                },
                {
                  "t": "ui",
                  "v": "Next: Add to Website ›"
                },
                {
                  "t": "text",
                  "v": "."
                }
              ],
              "t": "p"
            }
          ],
          "shotId": "pfp.rate-widget.buttons",
          "title": "Add your button"
        },
        {
          "body": [
            {
              "c": [
                {
                  "t": "text",
                  "v": "On "
                },
                {
                  "t": "ui",
                  "v": "Add it to your website"
                },
                {
                  "t": "text",
                  "v": ", press "
                },
                {
                  "t": "ui",
                  "v": "Copy code"
                },
                {
                  "t": "text",
                  "v": ". The button changes to "
                },
                {
                  "t": "ui",
                  "v": "Copy again"
                },
                {
                  "t": "text",
                  "v": ", so you know it worked."
                }
              ],
              "t": "p"
            }
          ],
          "shotId": "pfp.rate-widget.add-to-website",
          "title": "Copy the code"
        },
        {
          "body": [
            {
              "c": [
                {
                  "t": "text",
                  "v": "Open your website builder. Add a block named HTML, Code or Embed where you want your rates. Paste the code, then publish the page. You only do this once."
                }
              ],
              "t": "p"
            },
            {
              "caption": [
                {
                  "t": "text",
                  "v": "Illustration. Every website builder looks a little different."
                }
              ],
              "imageId": "pfp.illustration.paste-code",
              "t": "figure"
            }
          ],
          "title": "Paste it into your website"
        }
      ],
      "t": "steps"
    },
    {
      "c": [
        {
          "t": "text",
          "v": "More about this"
        }
      ],
      "id": "more-about-this",
      "t": "h2"
    },
    {
      "c": [
        {
          "items": [
            [
              {
                "t": "text",
                "v": "Your rates refresh on their own a few times each day. You never paste the code again."
              }
            ],
            [
              {
                "t": "text",
                "v": "The widget shows the best rate from the lenders you turned on in "
              },
              {
                "c": [
                  {
                    "t": "text",
                    "v": "My Rates"
                  }
                ],
                "t": "strong"
              },
              {
                "t": "text",
                "v": ", priced for your "
              },
              {
                "c": [
                  {
                    "t": "text",
                    "v": "sample borrower"
                  }
                ],
                "t": "term",
                "term": "Default Assumptions"
              },
              {
                "t": "text",
                "v": "."
              }
            ],
            [
              {
                "t": "text",
                "v": "Every widget saves by itself while you work. Come back to "
              },
              {
                "c": [
                  {
                    "t": "text",
                    "v": "Rate Widget"
                  }
                ],
                "t": "strong"
              },
              {
                "t": "text",
                "v": " any time to copy its code or link again."
              }
            ],
            [
              {
                "t": "text",
                "v": "You can make more than one widget. For example, one for your home page and one for a VA page."
              }
            ],
            [
              {
                "t": "text",
                "v": "On the Signature plan, "
              },
              {
                "c": [
                  {
                    "t": "text",
                    "v": "Rate Widget"
                  }
                ],
                "t": "strong"
              },
              {
                "t": "text",
                "v": " shows a lock. It comes with the Rates plan."
              }
            ]
          ],
          "t": "ul"
        }
      ],
      "kind": "good-to-know",
      "t": "callout"
    },
    {
      "c": [
        {
          "items": [
            [
              {
                "t": "text",
                "v": "No website? Press "
              },
              {
                "c": [
                  {
                    "t": "text",
                    "v": "Copy link"
                  }
                ],
                "t": "strong"
              },
              {
                "t": "text",
                "v": " to share a page of your live rates by text, or "
              },
              {
                "c": [
                  {
                    "t": "text",
                    "v": "Copy for email"
                  }
                ],
                "t": "strong"
              },
              {
                "t": "text",
                "v": " to paste a picture of today's rates into an email."
              }
            ],
            [
              {
                "t": "text",
                "v": "In the preview, press "
              },
              {
                "c": [
                  {
                    "t": "text",
                    "v": "Phone"
                  }
                ],
                "t": "strong"
              },
              {
                "t": "text",
                "v": " to see how your widget looks on a phone before you copy the code."
              }
            ],
            [
              {
                "c": [
                  {
                    "t": "text",
                    "v": "Strip"
                  }
                ],
                "t": "strong"
              },
              {
                "t": "text",
                "v": " fits across the top of a page. "
              },
              {
                "c": [
                  {
                    "t": "text",
                    "v": "Stack"
                  }
                ],
                "t": "strong"
              },
              {
                "t": "text",
                "v": " fits a narrow sidebar."
              }
            ],
            [
              {
                "t": "text",
                "v": "To pick one widget as your main one, press "
              },
              {
                "c": [
                  {
                    "t": "text",
                    "v": "⋯"
                  }
                ],
                "t": "strong"
              },
              {
                "t": "text",
                "v": " on it, then "
              },
              {
                "c": [
                  {
                    "t": "text",
                    "v": "Make this the default"
                  }
                ],
                "t": "strong"
              },
              {
                "t": "text",
                "v": "."
              }
            ]
          ],
          "t": "ul"
        }
      ],
      "kind": "tip",
      "t": "callout"
    },
    {
      "c": [
        {
          "a": [
            {
              "c": [
                {
                  "t": "text",
                  "v": "No lender is turned on yet. Press "
                },
                {
                  "c": [
                    {
                      "t": "text",
                      "v": "Turn on lenders"
                    }
                  ],
                  "t": "strong"
                },
                {
                  "t": "text",
                  "v": " on the Rate Widget page, or go to "
                },
                {
                  "c": [
                    {
                      "t": "text",
                      "v": "My Rates"
                    }
                  ],
                  "t": "strong"
                },
                {
                  "t": "text",
                  "v": " and add one."
                }
              ],
              "t": "p"
            }
          ],
          "q": [
            {
              "t": "text",
              "v": "The preview says it can't show my rates."
            }
          ],
          "t": "qa"
        },
        {
          "a": [
            {
              "c": [
                {
                  "t": "text",
                  "v": "None of your lenders has a price for that loan today. Pick a different loan, or turn on a lender who offers it."
                }
              ],
              "t": "p"
            }
          ],
          "q": [
            {
              "t": "text",
              "v": "A loan says \"Contact for pricing.\""
            }
          ],
          "t": "qa"
        },
        {
          "a": [
            {
              "c": [
                {
                  "t": "text",
                  "v": "Today's rate sheets aren't in yet. Check again in a few hours. If it lasts all day, message us."
                }
              ],
              "t": "p"
            }
          ],
          "q": [
            {
              "t": "text",
              "v": "It says \"Rates are temporarily unavailable.\""
            }
          ],
          "t": "qa"
        },
        {
          "a": [
            {
              "c": [
                {
                  "t": "text",
                  "v": "Make sure you used an HTML, Code or Embed block, not a text block. Then publish the page, not only save it. Some builders only show the widget on the live site, not in the editor."
                }
              ],
              "t": "p"
            }
          ],
          "q": [
            {
              "t": "text",
              "v": "I pasted the code, but nothing shows on my site."
            }
          ],
          "t": "qa"
        },
        {
          "a": [
            {
              "c": [
                {
                  "t": "text",
                  "v": "If your browser blocks copying, a box appears with the code in it. Select all of it and copy it yourself."
                }
              ],
              "t": "p"
            }
          ],
          "q": [
            {
              "t": "text",
              "v": "Copy code didn't copy."
            }
          ],
          "t": "qa"
        }
      ],
      "kind": "troubleshooting",
      "t": "callout"
    }
  ],
  "checkedAt": "f2fc9ff5cb",
  "lastChecked": "2026-12-09",
  "path": [
    "Your name",
    "Rate Widget",
    "+ New rate widget",
    "Add to Website",
    "Copy code"
  ],
  "plans": [
    "rates"
  ],
  "quickAnswer": [
    {
      "t": "text",
      "v": "Open your account menu (your name, top right) and choose "
    },
    {
      "c": [
        {
          "t": "text",
          "v": "Rate Widget"
        }
      ],
      "t": "strong"
    },
    {
      "t": "text",
      "v": ". Press "
    },
    {
      "c": [
        {
          "t": "text",
          "v": "+ New rate widget"
        }
      ],
      "t": "strong"
    },
    {
      "t": "text",
      "v": ", pick your loans, look, colors and buttons. On "
    },
    {
      "c": [
        {
          "t": "text",
          "v": "Add to Website"
        }
      ],
      "t": "strong"
    },
    {
      "t": "text",
      "v": ", press "
    },
    {
      "c": [
        {
          "t": "text",
          "v": "Copy code"
        }
      ],
      "t": "strong"
    },
    {
      "t": "text",
      "v": " and paste it into your website. Your rates update by themselves every day."
    }
  ],
  "readMinutes": 3,
  "related": [],
  "routes": [
    "/dashboard/rate-widget"
  ],
  "shortLink": "rate-widget",
  "slug": "put-your-rates-on-your-website",
  "title": "Put your rates on your website",
  "topic": "rates",
  "type": "how-to",
  "updatedAt": "2026-12-09T23:11:57.000Z",
  "video": {
    "status": "coming-soon"
  }
};

export const FIXTURE_PLANS: HelpPlan[] = [
  {
    "key": "signature",
    "name": "Signature",
    "onSale": true
  },
  {
    "key": "rates",
    "name": "Rates",
    "onSale": true
  },
  {
    "key": "check-your-rate",
    "name": "Check Your Rate",
    "onSale": true
  },
  {
    "key": "check-your-rate-team",
    "name": "Check Your Rate Team",
    "onSale": true
  },
  {
    "key": "full",
    "name": "Full PathfinderPro",
    "onSale": false
  }
];

export const FIXTURE_GLOSSARY: HelpGlossaryTerm[] = [
  {
    "aliases": [
      "annual percentage rate"
    ],
    "meaning": "The yearly cost of the loan including certain fees, not only the interest rate. No APR means PathfinderPro won't show the rate.",
    "seeAlso": null,
    "term": "APR"
  },
  {
    "aliases": [
      "sample borrower"
    ],
    "meaning": "The one borrower your rates are priced for: loan amount, down payment, credit score, occupancy, purpose, property type, lock.",
    "seeAlso": null,
    "term": "Default Assumptions"
  }
];

/** The bundle's images for this article: all stand-ins with no picture yet. */
export const FIXTURE_STANDIN_IMAGES: Record<string, HelpImage> = {
  "pfp.account-menu.open": {
    "alt": null,
    "desktop": null,
    "id": "pfp.account-menu.open",
    "markers": [],
    "shotAt": null,
    "standIn": true
  },
  "pfp.illustration.paste-code": {
    "alt": null,
    "desktop": null,
    "id": "pfp.illustration.paste-code",
    "markers": [],
    "shotAt": null,
    "standIn": true
  },
  "pfp.rate-widget.add-to-website": {
    "alt": null,
    "desktop": null,
    "id": "pfp.rate-widget.add-to-website",
    "markers": [],
    "shotAt": null,
    "standIn": true
  },
  "pfp.rate-widget.buttons": {
    "alt": null,
    "desktop": null,
    "id": "pfp.rate-widget.buttons",
    "markers": [],
    "shotAt": null,
    "standIn": true
  },
  "pfp.rate-widget.list": {
    "alt": null,
    "desktop": null,
    "id": "pfp.rate-widget.list",
    "markers": [],
    "shotAt": null,
    "standIn": true
  },
  "pfp.rate-widget.loans": {
    "alt": null,
    "desktop": null,
    "id": "pfp.rate-widget.loans",
    "markers": [],
    "shotAt": null,
    "standIn": true
  },
  "pfp.rate-widget.look": {
    "alt": null,
    "desktop": null,
    "id": "pfp.rate-widget.look",
    "markers": [],
    "shotAt": null,
    "standIn": true
  }
};

/** A picture for a shot id (an address only; tests never load it). */
export function fixturePicture(id: string, extra: Partial<HelpImage> = {}): HelpImage {
  return {
    id,
    alt: `Screen for ${id}`,
    desktop: { src: `https://help.example/pathfinder-pro/${id}.png`, w: 1280, h: 800 },
    markers: [
      { n: 1, kind: "circle", x: 0.5, y: 0.25 },
      { kind: "box", x: 0.1, y: 0.2, w: 0.3, h: 0.1 },
    ],
    standIn: false,
    shotAt: "2026-12-09T20:00:00.000Z",
    ...extra,
  };
}

/** Every shot of the article with a real picture. */
export function withPictures(): Record<string, HelpImage> {
  const out: Record<string, HelpImage> = {};
  for (const id of Object.keys(FIXTURE_STANDIN_IMAGES)) out[id] = fixturePicture(id);
  return out;
}

/** The article with "Take me there" targets on steps 1 and 6 (R-19); the real article has none yet. */
export function articleWithGoTo(): HelpArticle {
  const copy: HelpArticle = JSON.parse(JSON.stringify(FIXTURE_ARTICLE));
  for (const b of copy.body) {
    if (b.t !== "steps") continue;
    b.items[0]!.goTo = { path: "/dashboard/account", guide: "account-menu" };
    b.items[5]!.goTo = { path: "/dashboard/rate-widget", guide: "rate-widget-copy-code" };
  }
  return copy;
}
