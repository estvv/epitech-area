// Github
export type GithubPayload = {
    repoName: string;
};

export type GithubResult = {
    message: string;
    event: string;
    user: string;
    repo: string;
    branches: string[];
    action: string;
};
