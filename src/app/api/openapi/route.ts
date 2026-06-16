import { NextResponse } from 'next/server';

export async function GET() {
  const openApiSpec = {
    openapi: '3.0.0',
    info: {
      title: 'Enterprise SaaS Platform API Documentation',
      description: `
Welcome to the interactive API documentation for the **Enterprise SaaS Platform**.

This Swagger UI allows you to explore, execute, and test all backend routes including:
1. **Authentication** (Register, Login, Logout, Session retrieval, Token rotation)
2. **Catalog** (Product lists, creation, category, brand resolvers)
3. **Orders** (Cart management, customer checkout, order query)
4. **Vendor Hub** (Vendor profile updates, inventory control, vendor products, analytics, discounts)

### 🔐 Authentication Flow
All secured endpoints authenticate using either the HTTP-only \`accessToken\` cookie or an \`Authorization: Bearer <JWT>\` header.
- Use the **Login API** first to obtain an Access Token.
- Copy the returned \`accessToken\` and click the **"Authorize"** button at the top-right of Swagger UI to paste it, or use the interactive authentication helper at the top of this page.
      `,
      version: '1.0.0',
      contact: {
        name: 'API Platform Support',
        email: 'api-support@enterprise-saas.local'
      }
    },
    servers: [
      {
        url: '/',
        description: 'Current Environment'
      }
    ],
    components: {
      securitySchemes: {
        BearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Enter your Access Token (JWT) returned from the login API'
        },
        CookieAuth: {
          type: 'apiKey',
          in: 'cookie',
          name: 'accessToken',
          description: 'HTTP-only session cookie (automatically handled by the browser)'
        }
      },
      schemas: {
        ErrorResponse: {
          type: 'object',
          properties: {
            error: {
              type: 'string',
              example: 'Unauthorized access'
            }
          }
        },
        User: {
          type: 'object',
          properties: {
            id: { type: 'string', example: '65f12a3b4c5d6e7f8a9b0c1d' },
            email: { type: 'string', example: 'vendor@enterprise.com' },
            username: { type: 'string', example: 'vendor_shop' },
            role: { type: 'string', example: 'MEMBER' },
            profile: {
              type: 'object',
              properties: {
                firstName: { type: 'string', example: 'John' },
                lastName: { type: 'string', example: 'Doe' },
                avatarUrl: { type: 'string', example: 'https://api.dicebear.com/7.x/initials/svg?seed=John+Doe' },
                phoneNumber: { type: 'string', example: '+15551234567' },
                bio: { type: 'string', example: 'Official vendor shop' }
              }
            }
          }
        },
        Product: {
          type: 'object',
          properties: {
            id: { type: 'string', example: '65f12a3b4c5d6e7f8a9b0c2a' },
            name: { type: 'string', example: 'Quantum Tech Suit v4' },
            slug: { type: 'string', example: 'quantum-tech-suit-v4' },
            description: { type: 'string', example: 'Next-generation tech suit with thermal regulation.' },
            brand: { type: 'string', example: 'Nova Corp' },
            category: { type: 'string', example: 'Electronics' },
            price: { type: 'number', example: 1200 },
            compareAtPrice: { type: 'number', example: 1499 },
            sku: { type: 'string', example: 'QNT-SUIT-V4' },
            approvalStatus: { type: 'string', enum: ['PENDING', 'APPROVED', 'REJECTED'], example: 'APPROVED' }
          }
        },
        CartItemInput: {
          type: 'object',
          required: ['variantId', 'quantity'],
          properties: {
            variantId: { type: 'string', example: '65f12a3b4c5d6e7f8a9b0c2b' },
            quantity: { type: 'integer', example: 2 }
          }
        },
        OrderAddress: {
          type: 'object',
          required: ['fullName', 'addressLine1', 'city', 'state', 'postalCode', 'country'],
          properties: {
            fullName: { type: 'string', example: 'John Connor' },
            addressLine1: { type: 'string', example: 'Cargo Terminal Air Node 12' },
            city: { type: 'string', example: 'Houston' },
            state: { type: 'string', example: 'TX' },
            postalCode: { type: 'string', example: '77001' },
            country: { type: 'string', example: 'US' },
            phone: { type: 'string', example: '+1 (555) 901-2345' }
          }
        }
      }
    },
    paths: {
      '/api/auth/register': {
        post: {
          tags: ['Authentication'],
          summary: 'Register a new user',
          description: 'Creates a new user account. The first registered user is automatically designated as SUPER_ADMIN.',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['email', 'username', 'password', 'firstName', 'lastName'],
                  properties: {
                    email: { type: 'string', format: 'email', example: 'developer@enterprise.com' },
                    username: { type: 'string', example: 'dev_user' },
                    password: { type: 'string', format: 'password', example: 'securePassword123' },
                    firstName: { type: 'string', example: 'Jane' },
                    lastName: { type: 'string', example: 'Smith' }
                  }
                }
              }
            }
          },
          responses: {
            201: {
              description: 'Registration successful',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      message: { type: 'string', example: 'User registered successfully' },
                      userId: { type: 'string', example: '65f12a3b4c5d6e7f8a9b0c1d' }
                    }
                  }
                }
              }
            },
            400: {
              description: 'Validation failure or duplicate user data'
            },
            409: {
              description: 'Email or username already exists'
            }
          }
        }
      },
      '/api/auth/login': {
        post: {
          tags: ['Authentication'],
          summary: 'User Login',
          description: 'Authenticates user and returns access token + sets HTTP-only cookies (\`accessToken\`, \`refreshToken\`).',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['identifier', 'password'],
                  properties: {
                    identifier: { type: 'string', description: 'Username or Email', example: 'dev_user' },
                    password: { type: 'string', format: 'password', example: 'securePassword123' },
                    fingerprint: { type: 'string', description: 'Device fingerprint (optional)', example: 'web-fingerprint-default' }
                  }
                }
              }
            }
          },
          responses: {
            200: {
              description: 'Login successful',
              headers: {
                'Set-Cookie': {
                  description: 'Sets accessToken and refreshToken cookies',
                  schema: { type: 'string' }
                }
              },
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      message: { type: 'string', example: 'Login successful' },
                      accessToken: { type: 'string', example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' },
                      user: {
                        $ref: '#/components/schemas/User'
                      }
                    }
                  }
                }
              }
            },
            401: {
              description: 'Invalid credentials'
            },
            423: {
              description: 'Account is temporarily locked'
            },
            429: {
              description: 'Rate limit exceeded'
            }
          }
        }
      },
      '/api/auth/logout': {
        post: {
          tags: ['Authentication'],
          summary: 'Log out current session',
          description: 'Clears cookies and invalidates the session in the database.',
          responses: {
            200: {
              description: 'Logged out successfully',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      message: { type: 'string', example: 'Logged out successfully' }
                    }
                  }
                }
              }
            }
          }
        }
      },
      '/api/auth/refresh': {
        post: {
          tags: ['Authentication'],
          summary: 'Rotate Session Tokens',
          description: 'Exchanges current refresh token cookie for new access/refresh tokens.',
          responses: {
            200: {
              description: 'Tokens rotated successfully',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      message: { type: 'string', example: 'Tokens rotated successfully' },
                      accessToken: { type: 'string', example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' }
                    }
                  }
                }
              }
            },
            401: {
              description: 'Refresh token invalid or reuse detected'
            }
          }
        }
      },
      '/api/auth/me': {
        get: {
          tags: ['Authentication'],
          summary: 'Get current user profile',
          description: 'Returns profile details and roles of the authenticated session.',
          responses: {
            200: {
              description: 'User details',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      user: {
                        $ref: '#/components/schemas/User'
                      }
                    }
                  }
                }
              }
            },
            401: {
              description: 'Unauthorized session'
            }
          }
        }
      },
      '/api/catalog/products': {
        get: {
          tags: ['Catalog'],
          summary: 'Search & filter products',
          description: 'Lists all approved products. Admins/Sellers can view unapproved products by appending \`all=true\`.',
          parameters: [
            { name: 'search', in: 'query', schema: { type: 'string' }, description: 'Text search string' },
            { name: 'category', in: 'query', schema: { type: 'string' }, description: 'Filter by category slug' },
            { name: 'all', in: 'query', schema: { type: 'boolean' }, description: 'View all products (Requires admin/seller role)' }
          ],
          responses: {
            200: {
              description: 'List of matching products',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      products: {
                        type: 'array',
                        items: {
                          type: 'object',
                          properties: {
                            product: { $ref: '#/components/schemas/Product' },
                            variants: { type: 'array', items: { type: 'object' } }
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        },
        post: {
          tags: ['Catalog'],
          summary: 'Create a new product listing (Admin/Seller)',
          description: 'Creates a product and corresponding product variants.',
          security: [{ BearerAuth: [] }, { CookieAuth: [] }],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['name', 'description', 'brandName', 'categoryName', 'variants'],
                  properties: {
                    name: { type: 'string', example: 'Quantum Tech Suit v4' },
                    description: { type: 'string', example: 'Description details...' },
                    brandName: { type: 'string', example: 'Nova Corp' },
                    categoryName: { type: 'string', example: 'Electronics' },
                    seoTitle: { type: 'string', example: 'Buy Quantum Tech Suit' },
                    seoDescription: { type: 'string', example: 'A super advanced suit.' },
                    variants: {
                      type: 'array',
                      items: {
                        type: 'object',
                        required: ['price', 'sku'],
                        properties: {
                          sku: { type: 'string', example: 'QNT-SUIT-V4' },
                          price: { type: 'number', example: 1200 },
                          compareAtPrice: { type: 'number', example: 1499 },
                          attributes: { type: 'object', example: { color: 'black', size: 'L' } }
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          responses: {
            200: {
              description: 'Product created successfully'
            },
            403: {
              description: 'Forbidden - Insufficient permissions'
            }
          }
        }
      },
      '/api/orders': {
        get: {
          tags: ['Orders'],
          summary: 'List orders',
          description: 'Customers retrieve their own orders. Admins and Sellers retrieve all orders.',
          security: [{ BearerAuth: [] }, { CookieAuth: [] }],
          responses: {
            200: {
              description: 'Orders fetched successfully',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      orders: {
                        type: 'array',
                        items: {
                          type: 'object',
                          properties: {
                            order: { type: 'object' },
                            items: { type: 'array', items: { type: 'object' } }
                          }
                        }
                      }
                    }
                  }
                }
              }
            },
            401: {
              description: 'Unauthorized'
            }
          }
        }
      },
      '/api/orders/cart': {
        get: {
          tags: ['Orders'],
          summary: 'Retrieve user shopping cart',
          security: [{ BearerAuth: [] }, { CookieAuth: [] }],
          responses: {
            200: {
              description: 'Cart contents returned',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      items: {
                        type: 'array',
                        items: {
                          type: 'object',
                          properties: {
                            variantId: { type: 'string' },
                            quantity: { type: 'integer' },
                            sku: { type: 'string' },
                            price: { type: 'number' },
                            product: { type: 'object' }
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        },
        post: {
          tags: ['Orders'],
          summary: 'Update shopping cart items',
          security: [{ BearerAuth: [] }, { CookieAuth: [] }],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['items'],
                  properties: {
                    items: {
                      type: 'array',
                      items: {
                        $ref: '#/components/schemas/CartItemInput'
                      }
                    }
                  }
                }
              }
            }
          },
          responses: {
            200: {
              description: 'Cart updated successfully'
            }
          }
        }
      },
      '/api/orders/checkout': {
        post: {
          tags: ['Orders'],
          summary: 'Checkout cart items',
          description: 'Performs checkout, reserves stock, charges transaction, and completes order processing.',
          security: [{ BearerAuth: [] }, { CookieAuth: [] }],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['items', 'shippingAddress', 'billingAddress'],
                  properties: {
                    items: {
                      type: 'array',
                      items: {
                        $ref: '#/components/schemas/CartItemInput'
                      }
                    },
                    shippingAddress: { $ref: '#/components/schemas/OrderAddress' },
                    billingAddress: { $ref: '#/components/schemas/OrderAddress' },
                    couponCode: { type: 'string', example: 'WELCOME10' }
                  }
                }
              }
            }
          },
          responses: {
            200: {
              description: 'Checkout completed successfully',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      message: { type: 'string', example: 'Checkout completed successfully' },
                      order: { type: 'object' },
                      transactionId: { type: 'string', example: 'txn_17180000000_1234' }
                    }
                  }
                }
              }
            }
          }
        }
      },
      '/api/vendor/profile': {
        get: {
          tags: ['Vendor Hub'],
          summary: 'Get Vendor Store Profile',
          description: 'Gets vendor business details, plan, warehouse settings, policies, tax rate, and owner credentials.',
          security: [{ BearerAuth: [] }, { CookieAuth: [] }],
          responses: {
            200: {
              description: 'Vendor profile loaded'
            }
          }
        },
        put: {
          tags: ['Vendor Hub'],
          summary: 'Update Vendor Store Profile',
          security: [{ BearerAuth: [] }, { CookieAuth: [] }],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    storeName: { type: 'string', example: 'Aura Hardware' },
                    description: { type: 'string', example: 'Authorized reseller.' },
                    email: { type: 'string', example: 'sales@aurahardware.com' },
                    phone: { type: 'string', example: '+1 (555) 302-3928' },
                    logoUrl: { type: 'string', example: '🏬' },
                    shippingPolicy: { type: 'string', example: 'Ships in 1-2 business days.' },
                    returnPolicy: { type: 'string', example: '30-day returns accepted.' },
                    defaultCarrier: { type: 'string', example: 'FedEx Cargo' },
                    warehouseZip: { type: 'string', example: '77001' },
                    handlingDays: { type: 'string', example: '1' },
                    vatNumber: { type: 'string', example: 'US-987654321' },
                    taxRate: { type: 'string', example: '8.25' }
                  }
                }
              }
            }
          },
          responses: {
            200: {
              description: 'Profile updated'
            }
          }
        }
      },
      '/api/vendor/products': {
        get: {
          tags: ['Vendor Hub'],
          summary: 'Get vendor product listings',
          description: 'Filters and fetches products linked to this vendor organization.',
          security: [{ BearerAuth: [] }, { CookieAuth: [] }],
          parameters: [
            { name: 'search', in: 'query', schema: { type: 'string' } },
            { name: 'status', in: 'query', schema: { type: 'string' }, description: 'Filter by approvalStatus (PENDING, APPROVED, REJECTED)' },
            { name: 'category', in: 'query', schema: { type: 'string' } }
          ],
          responses: {
            200: {
              description: 'List of vendor products',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      products: {
                        type: 'array',
                        items: { $ref: '#/components/schemas/Product' }
                      }
                    }
                  }
                }
              }
            }
          }
        },
        post: {
          tags: ['Vendor Hub'],
          summary: 'Add a new product (Vendor Listing)',
          description: 'Adds a product. Status will be PENDING approval.',
          security: [{ BearerAuth: [] }, { CookieAuth: [] }],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['name', 'price', 'sku'],
                  properties: {
                    name: { type: 'string', example: 'Quantum Tech Suit v4' },
                    slug: { type: 'string', example: 'quantum-tech-suit-v4' },
                    description: { type: 'string', example: 'Next-gen protective suit.' },
                    brand: { type: 'string', example: 'Nova Corp' },
                    category: { type: 'string', example: 'Electronics' },
                    price: { type: 'number', example: 1200 },
                    compareAtPrice: { type: 'number', example: 1499 },
                    sku: { type: 'string', example: 'QNT-SUIT-V4' }
                  }
                }
              }
            }
          },
          responses: {
            201: {
              description: 'Product listing created successfully'
            }
          }
        }
      },
      '/api/vendor/orders': {
        get: {
          tags: ['Vendor Hub'],
          summary: 'Get vendor order list',
          description: 'Loads all customer orders containing inventory items associated with this vendor.',
          security: [{ BearerAuth: [] }, { CookieAuth: [] }],
          parameters: [
            { name: 'search', in: 'query', schema: { type: 'string' }, description: 'Order number query' },
            { name: 'status', in: 'query', schema: { type: 'string' } }
          ],
          responses: {
            200: {
              description: 'List of orders for vendor fulfilment'
            }
          }
        }
      },
      '/api/vendor/discounts': {
        get: {
          tags: ['Vendor Hub'],
          summary: 'List discount campaigns',
          security: [{ BearerAuth: [] }, { CookieAuth: [] }],
          responses: {
            200: {
              description: 'List of discount campaigns'
            }
          }
        },
        post: {
          tags: ['Vendor Hub'],
          summary: 'Create a new discount campaign',
          security: [{ BearerAuth: [] }, { CookieAuth: [] }],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['name', 'discountPercent', 'appliesTo', 'start', 'end'],
                  properties: {
                    name: { type: 'string', example: 'Winter Holiday Special' },
                    discountPercent: { type: 'integer', example: 20 },
                    appliesTo: { type: 'string', example: 'All Products' },
                    start: { type: 'string', format: 'date', example: '2026-11-20' },
                    end: { type: 'string', format: 'date', example: '2026-12-30' }
                  }
                }
              }
            }
          },
          responses: {
            201: {
              description: 'Discount campaign created'
            }
          }
        },
        put: {
          tags: ['Vendor Hub'],
          summary: 'Toggle discount campaign status',
          security: [{ BearerAuth: [] }, { CookieAuth: [] }],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['id', 'active'],
                  properties: {
                    id: { type: 'string', example: '65f12a3b4c5d6e7f8a9b0c2a' },
                    active: { type: 'boolean', example: false }
                  }
                }
              }
            }
          },
          responses: {
            200: {
              description: 'Campaign status updated'
            }
          }
        }
      },
      '/api/vendor/inventory': {
        get: {
          tags: ['Vendor Hub'],
          summary: 'Retrieve inventory list',
          description: 'Gets current stock levels, reserved quantities, and thresholds for all vendor SKUs.',
          security: [{ BearerAuth: [] }, { CookieAuth: [] }],
          responses: {
            200: {
              description: 'Inventory levels fetched'
            }
          }
        },
        put: {
          tags: ['Vendor Hub'],
          summary: 'Adjust SKU inventory',
          description: 'Adjusts available and reserved quantities. Automatically logs inventory movements.',
          security: [{ BearerAuth: [] }, { CookieAuth: [] }],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['sku'],
                  properties: {
                    sku: { type: 'string', example: 'QNT-SUIT-V4' },
                    adjustment: { type: 'integer', description: 'Adjustment count (e.g. +10 or -5)', example: 10 },
                    reservedAdjustment: { type: 'integer', description: 'Adjustment to reserved count', example: 0 }
                  }
                }
              }
            }
          },
          responses: {
            200: {
              description: 'Inventory adjusted successfully'
            }
          }
        }
      },
      '/api/vendor/analytics': {
        get: {
          tags: ['Vendor Hub'],
          summary: 'Get vendor sales analytics',
          description: 'Gets weekly revenue graphs, category splits, average ratings, and order statistics.',
          security: [{ BearerAuth: [] }, { CookieAuth: [] }],
          responses: {
            200: {
              description: 'Analytics summary'
            }
          }
        }
      }
    }
  };

  return NextResponse.json(openApiSpec);
}
