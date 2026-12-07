/**
 * RepoGlance - GitHub Public REST API Client
 * 
 * Handles URL parsing and calls to the official GitHub REST API.
 * No personal access tokens required.
 */

// Parses any GitHub URL or repository slug into { owner, repo }
export function parseGitHubUrl(input) {
  if (!input || typeof input !== 'string') return null;
  let trimmed = input.trim().replace(/^@+/, '');

  // Strip trailing slashes
  trimmed = trimmed.replace(/\/+$/, '');

  // Pattern 1: Any GitHub URL (e.g. https://github.com/owner/repo or github.com/owner/repo/tree/...)
  const fullMatch = trimmed.match(/(?:https?:\/\/)?(?:www\.)?github\.com\/([a-zA-Z0-9_.-]+)\/([a-zA-Z0-9_.-]+)/i);
  if (fullMatch) {
    return {
      owner: fullMatch[1],
      repo: fullMatch[2].replace(/\.git$/i, '')
    };
  }

  // Pattern 2: Short format (e.g. owner/repo)
  const parts = trimmed.split('/').filter(Boolean);
  if (parts.length >= 2) {
    return {
      owner: parts[0],
      repo: parts[1].replace(/\.git$/i, '')
    };
  }

  // Pattern 3: Single name (fallback to owner = repo name)
  if (parts.length === 1 && parts[0].length > 0) {
    return {
      owner: parts[0],
      repo: parts[0]
    };
  }

  return null;
}

// Fetches live repository metadata from GitHub REST API
export async function fetchGitHubRepo(owner, repo) {
  const url = `https://api.github.com/repos/${owner}/${repo}`;

  const response = await fetch(url, {
    headers: {
      'Accept': 'application/vnd.github.v3+json',
    }
  });

  if (response.status === 404) {
    throw new Error(`Repository "${owner}/${repo}" was not found on GitHub.`);
  }

  if (response.status === 403) {
    const resetTime = response.headers.get('x-ratelimit-reset');
    const resetTimeStr = resetTime ? new Date(parseInt(resetTime, 10) * 1000).toLocaleTimeString() : 'shortly';
    throw new Error(`GitHub API public rate limit reached (60 requests/hr). Limit resets at ${resetTimeStr}.`);
  }

  if (!response.ok) {
    throw new Error(`GitHub API error (${response.status}): ${response.statusText}`);
  }

  const data = await response.json();

  // Try fetching closed issues count via GitHub Search API (optional)
  let closedIssues = null;
  try {
    const searchRes = await fetch(
      `https://api.github.com/search/issues?q=repo:${owner}/${repo}+type:issue+state:closed&per_page=1`,
      { headers: { 'Accept': 'application/vnd.github.v3+json' } }
    );
    if (searchRes.ok) {
      const searchData = await searchRes.json();
      closedIssues = searchData.total_count;
    }
  } catch {
    // If search API is rate limited, scoring gracefully handles missing closed issues
  }

  return {
    owner: data.owner?.login || owner,
    ownerAvatar: data.owner?.avatar_url,
    name: data.name,
    nameWithOwner: data.full_name,
    description: data.description || 'No description provided.',
    primaryLanguage: data.language || 'Unknown',
    stars: data.stargazers_count,
    forks: data.forks_count,
    watchers: data.watchers_count || data.subscribers_count,
    openIssues: data.open_issues_count,
    closedIssues: closedIssues,
    diskUsageKb: data.size,
    isArchived: Boolean(data.archived),
    isFork: Boolean(data.fork),
    createdAt: data.created_at,
    pushedAt: data.pushed_at,
    license: data.license ? data.license.spdx_id || data.license.name : 'None',
    defaultBranch: data.default_branch,
    htmlUrl: data.html_url,
  };
}
