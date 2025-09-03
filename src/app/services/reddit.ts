/**
 * Program IDL in camelCase format in order to be used in JS/TS.
 *
 * Note that this is only a type helper and is not the actual IDL. The original
 * IDL can be found at `target/idl/reddit.json`.
 */
export type Reddit = {
  "address": "Hnn47W1A3dbVRsb1vqP6T3tKNxx9rcUvinPuSkjiJsG5",
  "metadata": {
    "name": "reddit",
    "version": "0.1.0",
    "spec": "0.1.0",
    "description": "Created with Anchor"
  },
  "instructions": [
    {
      "name": "addComment",
      "discriminator": [
        59,
        175,
        193,
        236,
        134,
        214,
        75,
        141
      ],
      "accounts": [
        {
          "name": "author",
          "writable": true,
          "signer": true
        },
        {
          "name": "comment",
          "writable": true
        },
        {
          "name": "post",
          "writable": true
        },
        {
          "name": "systemProgram",
          "address": "11111111111111111111111111111111"
        }
      ],
      "args": [
        {
          "name": "commentContent",
          "type": "string"
        }
      ]
    },
    {
      "name": "createNewCommunity",
      "discriminator": [
        192,
        126,
        182,
        53,
        101,
        106,
        114,
        3
      ],
      "accounts": [
        {
          "name": "creator",
          "writable": true,
          "signer": true
        },
        {
          "name": "community",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  99,
                  111,
                  109,
                  109,
                  117,
                  110,
                  105,
                  116,
                  121
                ]
              },
              {
                "kind": "arg",
                "path": "name"
              },
              {
                "kind": "account",
                "path": "creator"
              }
            ]
          }
        },
        {
          "name": "systemProgram",
          "address": "11111111111111111111111111111111"
        }
      ],
      "args": [
        {
          "name": "name",
          "type": "string"
        }
      ]
    },
    {
      "name": "createNewPost",
      "discriminator": [
        176,
        71,
        183,
        14,
        234,
        248,
        103,
        30
      ],
      "accounts": [
        {
          "name": "author",
          "writable": true,
          "signer": true
        },
        {
          "name": "post",
          "writable": true
        },
        {
          "name": "community",
          "writable": true
        },
        {
          "name": "systemProgram",
          "address": "11111111111111111111111111111111"
        }
      ],
      "args": [
        {
          "name": "title",
          "type": "string"
        },
        {
          "name": "content",
          "type": "string"
        }
      ]
    },
    {
      "name": "downvoteComment",
      "discriminator": [
        173,
        215,
        74,
        25,
        188,
        193,
        19,
        40
      ],
      "accounts": [
        {
          "name": "voter",
          "writable": true,
          "signer": true
        },
        {
          "name": "vote",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  99,
                  111,
                  109,
                  109,
                  101,
                  110,
                  116,
                  95,
                  118,
                  111,
                  116,
                  101
                ]
              },
              {
                "kind": "account",
                "path": "voter"
              },
              {
                "kind": "account",
                "path": "comment"
              }
            ]
          }
        },
        {
          "name": "comment",
          "writable": true
        },
        {
          "name": "systemProgram",
          "address": "11111111111111111111111111111111"
        }
      ],
      "args": []
    },
    {
      "name": "downvotePost",
      "discriminator": [
        243,
        158,
        120,
        197,
        207,
        243,
        129,
        49
      ],
      "accounts": [
        {
          "name": "voter",
          "writable": true,
          "signer": true
        },
        {
          "name": "vote",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  112,
                  111,
                  115,
                  116,
                  95,
                  118,
                  111,
                  116,
                  101
                ]
              },
              {
                "kind": "account",
                "path": "voter"
              },
              {
                "kind": "account",
                "path": "post"
              }
            ]
          }
        },
        {
          "name": "post",
          "writable": true
        },
        {
          "name": "systemProgram",
          "address": "11111111111111111111111111111111"
        }
      ],
      "args": []
    },
    {
      "name": "followNewCommunity",
      "discriminator": [
        125,
        15,
        41,
        101,
        11,
        241,
        50,
        183
      ],
      "accounts": [
        {
          "name": "follower",
          "writable": true,
          "signer": true
        },
        {
          "name": "communityFollow",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  102,
                  111,
                  108,
                  108,
                  111,
                  119,
                  95,
                  99,
                  111,
                  109,
                  109,
                  117,
                  110,
                  105,
                  116,
                  121
                ]
              },
              {
                "kind": "account",
                "path": "follower"
              },
              {
                "kind": "account",
                "path": "followedCommunity"
              }
            ]
          }
        },
        {
          "name": "followedCommunity",
          "writable": true
        },
        {
          "name": "systemProgram",
          "address": "11111111111111111111111111111111"
        }
      ],
      "args": []
    },
    {
      "name": "upvoteComment",
      "discriminator": [
        79,
        90,
        224,
        0,
        14,
        100,
        94,
        201
      ],
      "accounts": [
        {
          "name": "voter",
          "writable": true,
          "signer": true
        },
        {
          "name": "vote",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  99,
                  111,
                  109,
                  109,
                  101,
                  110,
                  116,
                  95,
                  118,
                  111,
                  116,
                  101
                ]
              },
              {
                "kind": "account",
                "path": "voter"
              },
              {
                "kind": "account",
                "path": "comment"
              }
            ]
          }
        },
        {
          "name": "comment",
          "writable": true
        },
        {
          "name": "systemProgram",
          "address": "11111111111111111111111111111111"
        }
      ],
      "args": []
    },
    {
      "name": "upvotePost",
      "discriminator": [
        198,
        186,
        192,
        175,
        171,
        226,
        72,
        252
      ],
      "accounts": [
        {
          "name": "voter",
          "writable": true,
          "signer": true
        },
        {
          "name": "vote",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  112,
                  111,
                  115,
                  116,
                  95,
                  118,
                  111,
                  116,
                  101
                ]
              },
              {
                "kind": "account",
                "path": "voter"
              },
              {
                "kind": "account",
                "path": "post"
              }
            ]
          }
        },
        {
          "name": "post",
          "writable": true
        },
        {
          "name": "systemProgram",
          "address": "11111111111111111111111111111111"
        }
      ],
      "args": []
    }
  ],
  "accounts": [
    {
      "name": "comment",
      "discriminator": [
        150,
        135,
        96,
        244,
        55,
        199,
        50,
        65
      ]
    },
    {
      "name": "commentVote",
      "discriminator": [
        202,
        187,
        88,
        120,
        219,
        212,
        207,
        51
      ]
    },
    {
      "name": "community",
      "discriminator": [
        192,
        73,
        211,
        158,
        178,
        81,
        19,
        112
      ]
    },
    {
      "name": "communityFollow",
      "discriminator": [
        226,
        151,
        227,
        142,
        211,
        97,
        86,
        159
      ]
    },
    {
      "name": "post",
      "discriminator": [
        8,
        147,
        90,
        186,
        185,
        56,
        192,
        150
      ]
    },
    {
      "name": "postVote",
      "discriminator": [
        103,
        146,
        46,
        13,
        234,
        235,
        90,
        98
      ]
    }
  ],
  "errors": [
    {
      "code": 6000,
      "name": "communityNameRequired",
      "msg": "Community name is required"
    },
    {
      "code": 6001,
      "name": "communityNameTooLong",
      "msg": "Community name is too long"
    },
    {
      "code": 6002,
      "name": "alreadyFollowingCommunity",
      "msg": "You are already following this community"
    },
    {
      "code": 6003,
      "name": "postTitleRequired",
      "msg": "Post title is required"
    },
    {
      "code": 6004,
      "name": "postTitleTooLong",
      "msg": "Post title is too long"
    },
    {
      "code": 6005,
      "name": "postContentRequired",
      "msg": "Post content is required"
    },
    {
      "code": 6006,
      "name": "postContentTooLong",
      "msg": "Post content is too long"
    },
    {
      "code": 6007,
      "name": "underflowError",
      "msg": "Underflow error"
    },
    {
      "code": 6008,
      "name": "overflowError",
      "msg": "Overflow error"
    },
    {
      "code": 6009,
      "name": "unauthorized",
      "msg": "unauthorized"
    },
    {
      "code": 6010,
      "name": "commentIsRequired",
      "msg": "Comment is required"
    },
    {
      "code": 6011,
      "name": "commentContentTooLong",
      "msg": "Comment must be 280 characters or less"
    }
  ],
  "types": [
    {
      "name": "comment",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "content",
            "type": "string"
          },
          {
            "name": "author",
            "type": "pubkey"
          },
          {
            "name": "post",
            "type": "pubkey"
          },
          {
            "name": "upVotes",
            "type": "u64"
          },
          {
            "name": "downVotes",
            "type": "u64"
          }
        ]
      }
    },
    {
      "name": "commentVote",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "voter",
            "type": "pubkey"
          },
          {
            "name": "comment",
            "type": "pubkey"
          },
          {
            "name": "voteType",
            "type": {
              "defined": {
                "name": "voteType"
              }
            }
          },
          {
            "name": "bump",
            "type": "u8"
          }
        ]
      }
    },
    {
      "name": "community",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "name",
            "type": "string"
          },
          {
            "name": "creator",
            "type": "pubkey"
          },
          {
            "name": "followers",
            "type": "u64"
          },
          {
            "name": "bump",
            "type": "u8"
          }
        ]
      }
    },
    {
      "name": "communityFollow",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "follower",
            "type": "pubkey"
          },
          {
            "name": "community",
            "type": "pubkey"
          },
          {
            "name": "bump",
            "type": "u8"
          }
        ]
      }
    },
    {
      "name": "post",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "title",
            "type": "string"
          },
          {
            "name": "content",
            "type": "string"
          },
          {
            "name": "author",
            "type": "pubkey"
          },
          {
            "name": "community",
            "type": "pubkey"
          },
          {
            "name": "upVotes",
            "type": "u64"
          },
          {
            "name": "downVotes",
            "type": "u64"
          },
          {
            "name": "commentsCount",
            "type": "u64"
          },
          {
            "name": "createdAt",
            "type": "u64"
          },
          {
            "name": "bump",
            "type": "u8"
          }
        ]
      }
    },
    {
      "name": "postVote",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "voter",
            "type": "pubkey"
          },
          {
            "name": "post",
            "type": "pubkey"
          },
          {
            "name": "voteType",
            "type": {
              "defined": {
                "name": "voteType"
              }
            }
          },
          {
            "name": "bump",
            "type": "u8"
          }
        ]
      }
    },
    {
      "name": "voteType",
      "type": {
        "kind": "enum",
        "variants": [
          {
            "name": "none"
          },
          {
            "name": "upVote"
          },
          {
            "name": "downVote"
          }
        ]
      }
    }
  ]
};
