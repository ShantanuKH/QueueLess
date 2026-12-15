const API_BASE_URL = import.meta.env.VITE_API_BASE_URL


// ============================================================
// REFRESH ACCESS TOKEN
// ============================================================

async function refreshAccessToken() {
  const refreshToken =
    sessionStorage.getItem('refreshToken')

  if (!refreshToken) {
    return null
  }

  try {
    const response = await fetch(
      `${API_BASE_URL}/api/auth/refresh`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          refreshToken,
        }),
      }
    )

    if (!response.ok) {
      return null
    }

    const data = await response.json()

    if (!data.accessToken) {
      return null
    }

    sessionStorage.setItem(
      'accessToken',
      data.accessToken
    )

    return data.accessToken
  } catch (error) {
    return null
  }
}


// ============================================================
// AUTHENTICATED FETCH
// ============================================================

async function authenticatedFetch(
  url,
  options = {}
) {
  let accessToken =
    sessionStorage.getItem('accessToken')

  // ----------------------------------------------------------
  // First request using current access token
  // ----------------------------------------------------------

  const response = await fetch(
    url,
    {
      ...options,
      headers: {
        ...(options.headers || {}),
        Authorization: `Bearer ${accessToken}`,
      },
    }
  )

  // ----------------------------------------------------------
  // Access token is still valid
  // ----------------------------------------------------------

  if (response.status !== 401) {
    return response
  }

  // ----------------------------------------------------------
  // Access token expired/invalid
  // Try to refresh it
  // ----------------------------------------------------------

  const newAccessToken =
    await refreshAccessToken()

  // ----------------------------------------------------------
  // Refresh token is also invalid/expired
  // ----------------------------------------------------------

  if (!newAccessToken) {
    sessionStorage.removeItem('accessToken')
    sessionStorage.removeItem('refreshToken')
    sessionStorage.removeItem('user')

    throw new Error(
      'Session expired. Please login again.'
    )
  }

  // ----------------------------------------------------------
  // Retry original request ONCE with new access token
  // ----------------------------------------------------------

  return fetch(
    url,
    {
      ...options,
      headers: {
        ...(options.headers || {}),
        Authorization: `Bearer ${newAccessToken}`,
      },
    }
  )
}


// ============================================================
// QUEUE APIs
// ============================================================

export async function getQueues() {
  const response = await authenticatedFetch(
    `${API_BASE_URL}/api/queues`
  )

  if (!response.ok) {
    throw new Error('Failed to fetch queues')
  }

  return response.json()
}


export async function joinQueue(queueId) {
  const response = await authenticatedFetch(
    `${API_BASE_URL}/api/queues/${queueId}/join`,
    {
      method: 'POST',
    }
  )

  if (!response.ok) {
    if (response.status === 403) {
      throw new Error(
        'You do not have permission to join this queue'
      )
    }

    throw new Error('Unable to join queue')
  }

  return response.json()
}


export async function getTokenStatus(tokenId) {
  const response = await authenticatedFetch(
    `${API_BASE_URL}/api/tokens/${tokenId}/status`
  )

  if (!response.ok) {
    throw new Error(
      'Unable to fetch token status'
    )
  }

  return response.json()
}


export async function getQueueTokens(queueId) {
  const response = await authenticatedFetch(
    `${API_BASE_URL}/api/queues/${queueId}/tokens`
  )

  if (!response.ok) {
    throw new Error(
      'Failed to fetch queue tokens'
    )
  }

  return response.json()
}


export async function callNextToken(queueId) {
  const response = await authenticatedFetch(
    `${API_BASE_URL}/api/queues/${queueId}/next`,
    {
      method: 'POST',
    }
  )

  if (!response.ok) {
    throw new Error(
      'Unable to call next token'
    )
  }

  return response.json()
}


export async function serveToken(tokenId) {
  const response = await authenticatedFetch(
    `${API_BASE_URL}/api/tokens/${tokenId}/serve`,
    {
      method: 'PATCH',
    }
  )

  if (!response.ok) {
    throw new Error(
      'Unable to serve token'
    )
  }

  return response.json()
}


export async function cancelToken(tokenId) {
  const response = await authenticatedFetch(
    `${API_BASE_URL}/api/tokens/${tokenId}/cancel`,
    {
      method: 'PATCH',
    }
  )

  if (!response.ok) {
    throw new Error(
      'Unable to cancel token'
    )
  }

  return response.json()
}


// ============================================================
// CREATE / MANAGE QUEUE
// ============================================================

export async function createQueue(serviceId) {
  const response = await authenticatedFetch(
    `${API_BASE_URL}/api/queues`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        serviceId,
      }),
    }
  )

  if (!response.ok) {
    if (response.status === 403) {
      throw new Error(
        'You do not have permission to create a queue'
      )
    }

    throw new Error(
      'Unable to create queue'
    )
  }

  return response.json()
}


export async function getQueueById(queueId) {
  const response = await authenticatedFetch(
    `${API_BASE_URL}/api/queues/${queueId}`
  )

  if (!response.ok) {
    throw new Error(
      'Unable to fetch queue'
    )
  }

  return response.json()
}


export async function openQueue(queueId) {
  const response = await authenticatedFetch(
    `${API_BASE_URL}/api/queues/${queueId}/open`,
    {
      method: 'PATCH',
    }
  )

  if (!response.ok) {
    if (response.status === 403) {
      throw new Error(
        'You do not have permission to open this queue'
      )
    }

    throw new Error(
      'Unable to open queue'
    )
  }

  return response.json()
}


export async function closeQueue(queueId) {
  const response = await authenticatedFetch(
    `${API_BASE_URL}/api/queues/${queueId}/close`,
    {
      method: 'PATCH',
    }
  )

  if (!response.ok) {
    if (response.status === 403) {
      throw new Error(
        'You do not have permission to close this queue'
      )
    }

    throw new Error(
      'Unable to close queue'
    )
  }

  return response.json()
}


// ============================================================
// CUSTOMER QUEUE
// ============================================================

export async function leaveQueue() {
  const response = await authenticatedFetch(
    `${API_BASE_URL}/api/customers/me/queue/leave`,
    {
      method: 'POST',
    }
  )

  if (!response.ok) {
    if (response.status === 404) {
      throw new Error(
        'You are not currently in a queue'
      )
    }

    throw new Error(
      'Unable to leave queue'
    )
  }

  return response.json()
}


// ============================================================
// CUSTOMER TOKEN HISTORY
// ============================================================

export async function getCustomerTokenHistory() {
  const response = await authenticatedFetch(
    `${API_BASE_URL}/api/customers/me/tokens`
  )

  if (!response.ok) {
    if (response.status === 403) {
      throw new Error(
        'You do not have permission to view queue history'
      )
    }

    throw new Error(
      'Unable to fetch queue history'
    )
  }

  return response.json()
}


export async function deleteCustomerToken(tokenId) {
  const response = await authenticatedFetch(
    `${API_BASE_URL}/api/customers/me/tokens/${tokenId}`,
    {
      method: 'DELETE',
    }
  )

  if (!response.ok) {
    if (response.status === 403) {
      throw new Error(
        'You do not have permission to delete this token'
      )
    }

    throw new Error(
      'Unable to delete queue history'
    )
  }
}


export async function deleteCustomerTokenHistory() {
  const response = await authenticatedFetch(
    `${API_BASE_URL}/api/customers/me/tokens`,
    {
      method: 'DELETE',
    }
  )

  if (!response.ok) {
    if (response.status === 403) {
      throw new Error(
        'You do not have permission to delete queue history'
      )
    }

    throw new Error(
      'Unable to clear queue history'
    )
  }
}
