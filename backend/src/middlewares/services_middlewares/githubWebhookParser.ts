interface WebhookSummary {
    message?: string;
    event: string;
    user: string;
    repo: string;
    branches: string[];
    prLink?: string;
    action?: string;
    commentBody?: string;
    reviewState?: string;
}

function parseGitHubWebhook(event: string, payload: any): WebhookSummary | null {
    const repo = payload.repository?.full_name || 'unknown';

    switch (event) {
        case 'push': {
            const user = payload.pusher?.name || payload.sender?.login || 'unknown';
            const branchRef = payload.ref || 'unknown';
            const branch = branchRef.replace('refs/heads/', 'unknown');

            console.log(`[Push Event] User: ${user} pushed to repo: ${repo} on branch: ${branch}`);

            return {
                message: `[Push Event] User: ${user} pushed to repo: ${repo} on branch: ${branch}`,
                event,
                user,
                repo,
                branches: [branch],
                action: payload.created ? 'branch created' : 'push'
            };
        }

        case 'create': {
            if (payload.ref_type === 'branch') {
                const user = payload.sender?.login || 'unknown';
                const branch = payload.ref || 'unknown';

                console.log(`[Branch Created] User: ${user} created branch: ${branch} on repo: ${repo}`);

                return {
                    message: `[Branch Created] User: ${user} created branch: ${branch} on repo: ${repo}`,
                    event,
                    user,
                    repo,
                    branches: [branch],
                    action: 'branch created'
                };
            }
            return null;
        }

        case 'pull_request': {
            const user = payload.sender?.login || 'unknown';
            const pr = payload.pull_request;
            if (!pr) return null;
            if (!['opened', 'closed', 'reopened'].includes(payload.action)) return null;

            const branches = [pr.head?.ref || 'unknown', pr.base?.ref || 'unknown'];

            console.log(`[Pull Request] User: ${user} performed action: ${payload.action} on repo: ${repo}`);
            console.log(`PR Link: ${pr.html_url}, Source branch: ${branches[0]}, Target branch: ${branches[1]}`);

            return {
                message: `[Pull Request] User: ${user} performed action: ${payload.action} on repo: ${repo}, PR Link: ${pr.html_url}, Source branch: ${branches[0]}, Target branch: ${branches[1]}`,
                event,
                user,
                repo,
                branches,
                prLink: pr.html_url,
                action: payload.action
            };
        }

        case 'pull_request_review_comment': {
            const user = payload.comment?.user?.login || 'unknown';
            const pr = payload.pull_request;
            if (!pr) return null;

            const branches = [pr.head?.ref || 'unknown', pr.base?.ref || 'unknown'];
            const commentBody = payload.comment?.body || '';

            console.log(`[PR Review Comment] User: ${user} commented on repo: ${repo}`);
            console.log(`PR Link: ${pr.html_url}, Source branch: ${branches[0]}, Target branch: ${branches[1]}`);
            console.log(`Comment: ${commentBody}`);

            return {
                message: `[PR Review Comment] User: ${user} commented on repo: ${repo}, PR Link: ${pr.html_url}, Source branch: ${branches[0]}, Target branch: ${branches[1]}, Comment: ${commentBody}`,
                event,
                user,
                repo,
                branches,
                prLink: pr.html_url,
                commentBody
            };
        }

        case 'pull_request_review': {
            const user = payload.review?.user?.login || 'unknown';
            const pr = payload.pull_request;
            if (!pr) return null;

            const branches = [pr.head?.ref || 'unknown', pr.base?.ref || 'unknown'];
            const reviewState = payload.review?.state || 'unknown';

            console.log(`[PR Review] User: ${user} reviewed PR on repo: ${repo} with state: ${reviewState}`);
            console.log(`PR Link: ${pr.html_url}, Source branch: ${branches[0]}, Target branch: ${branches[1]}`);

            return {
                message: `[PR Review] User: ${user} reviewed PR on repo: ${repo} with state: ${reviewState}, PR Link: ${pr.html_url}, Source branch: ${branches[0]}, Target branch: ${branches[1]}`,
                event,
                user,
                repo,
                branches,
                prLink: pr.html_url,
                reviewState
            };
        }

        default:
            console.log(`[Unhandled Event] Received GitHub event: ${event}`);
            return null;
    }
}

export default parseGitHubWebhook;
