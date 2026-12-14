---
layout: default
title: "Results so far"
description: "Every numbered definition, algorithm and result of Advanced Probabilistic Methods Related to Reinforcement Learning (TU Berlin, Winter 2026/27), with a one-line statement and a link to the notes."
nav: "teaching"
body_class: "course notes"
math: true
---
# Results so far

[Advanced Probabilistic Methods Related to Reinforcement Learning](course-rl-2026.html) · TU Berlin · Winter 2026/27
{: .lede}

Every numbered definition, algorithm and result from the lecture notes, in one line each, with a link to the full statement. Conditions are abbreviated; the notes have the precise hypotheses.

## Lecture 1: Stochastic bandits and concentration

- [Definition 1.1](course-rl-2026-lecture-1.html#definition-1-1) (stochastic bandit model). Arms with reward laws $$\mu_1, \dots, \mu_K$$ and means $$m_a$$; given the past and the arm pulled, the reward has law $$\mu_{A_t}$$. Best mean $$m^* = \max_a m_a$$, gaps $$\Delta_a = m^* - m_a$$.
- [Remark 1.2](course-rl-2026-lecture-1.html#remark-1-2) (stationarity). The laws $$\mu_a$$ do not change over time.
- [Definition 1.3](course-rl-2026-lecture-1.html#definition-1-3) (policy). Kernels $$\pi_t(a, h)$$ with $$\mathbb P(A_t = a \mid H_{t-1}) = \pi_t(a, H_{t-1})$$.
- [Example 1.4](course-rl-2026-lecture-1.html#example-1-4) (policies). Always arm 1; uniformly random; each arm once, then the best average.
- [Definition 1.5](course-rl-2026-lecture-1.html#definition-1-5) (regret). $$R_n(\pi) = n\, m^* - \mathbb E_\pi\big[\sum_{t \le n} X_t\big]$$.
- [Lemma 1.6](course-rl-2026-lecture-1.html#lemma-1-6) (regret decomposition). $$R_n(\pi) = \sum_a \Delta_a\, \mathbb E_\pi[N_a(n)]$$.
- [Remark 1.7](course-rl-2026-lecture-1.html#remark-1-7). Lemma 1.6 only uses the mean of $$X_t$$ given the past and the current arm.
- [Definition 1.8](course-rl-2026-lecture-1.html#definition-1-8) (sub-Gaussian). $$\mathbb E\big[e^{\lambda(X - m)}\big] \le e^{\lambda^2 \sigma^2/2}$$ for all $$\lambda \in \mathbb R$$.
- [Lemma 1.9](course-rl-2026-lecture-1.html#lemma-1-9) (examples). $$N(m, \sigma^2)$$ is $$\sigma$$-sub-Gaussian; values in $$[a, b]$$ give $$\frac{b-a}{2}$$; scaling by $$c$$ gives $$\lvert c\rvert\sigma$$; independent sums give $$\sqrt{\sigma_1^2 + \sigma_2^2}$$.
- [Theorem 1.10](course-rl-2026-lecture-1.html#theorem-1-10) (Chernoff bound). For $$s$$ independent $$\sigma$$-sub-Gaussian samples, $$\mathbb P(\hat m_s - m \ge \varepsilon) \le e^{-s\varepsilon^2/(2\sigma^2)}$$, and the same for the lower tail.
- [Corollary 1.11](course-rl-2026-lecture-1.html#corollary-1-11) (confidence intervals). With probability at least $$1 - \delta$$, $$\hat m_s < m + \sqrt{2\sigma^2 \log(1/\delta)/s}$$.

## Lecture 2: Explore-then-commit and UCB

- [Definition 2.1](course-rl-2026-lecture-2.html#definition-2-1) (policy function). $$f_t(h, x)$$ is the arm whose piece of $$[0, 1)$$, of length $$\pi_t(a, h)$$, contains $$x$$.
- [Definition 2.2](course-rl-2026-lecture-2.html#definition-2-2) (reward table). $$A_t = f_t(H_{t-1}, U_t)$$ and $$X_t = Y_{A_t, N_{A_t}(t)}$$, with independent decks $$Y_{a,s} \sim \mu_a$$; this is the same model as Definition 1.1.
- [Algorithm 2.3](course-rl-2026-lecture-2.html#algorithm-2-3) (explore-then-commit). Play each arm $$\ell$$ times, then commit to the best empirical mean.
- [Theorem 2.4](course-rl-2026-lecture-2.html#theorem-2-4) (ETC). For $$\sigma$$-sub-Gaussian rewards, $$R_n \le \ell \sum_a \Delta_a + n \sum_a \Delta_a e^{-\ell\Delta_a^2/(4\sigma^2)}$$; with $$\ell_{\min} = \lceil (4\sigma^2/\Delta_{\min}^2)\log n \rceil$$, $$R_n \le \sum_a \Delta_a \big(\frac{4\sigma^2\log n}{\Delta_{\min}^2} + 2\big)$$.
- [Algorithm 2.5](course-rl-2026-lecture-2.html#algorithm-2-5) (UCB). Play an arm maximising $$\hat m_a + \sqrt{2\sigma^2\log(1/\delta)/N_a}$$.
- [Theorem 2.6](course-rl-2026-lecture-2.html#theorem-2-6) (UCB). For $$\sigma$$-sub-Gaussian rewards and $$\delta = 1/n^2$$, $$\mathbb E[N_a(n)] \le 3 + 16\sigma^2\log n/\Delta_a^2$$, so $$R_n \le 3\sum_a \Delta_a + \sum_{a : \Delta_a > 0} 16\sigma^2\log n/\Delta_a$$; and $$R_n \le 8\sigma\sqrt{Kn\log n} + 3\sum_a \Delta_a$$.
- [Remark 2.7](course-rl-2026-lecture-2.html#remark-2-7). $$\Delta$$ is not used by UCB; the constant 16 is loose; $$\delta$$ must shrink with $$n$$; instance-dependent and worst-case guarantees.

## Lecture 3: Relative entropy and lower bounds

- [Definition 3.1](course-rl-2026-lecture-3.html#definition-3-1) (Kullback–Leibler divergence). $$\mathrm{KL}(P \,\Vert\, Q) = \mathbb E_P[\log (dP/dQ)]$$ if $$P \ll Q$$, and $$+\infty$$ otherwise.
- [Lemma 3.2](course-rl-2026-lecture-3.html#lemma-3-2) (Gibbs' inequality). $$\mathrm{KL}(P \,\Vert\, Q) \ge 0$$, with equality if and only if $$P = Q$$.
- [Example 3.3](course-rl-2026-lecture-3.html#example-3-3) (Gaussian measures). $$\mathrm{KL}(N(m, \sigma^2) \,\Vert\, N(m', \sigma^2)) = (m - m')^2/(2\sigma^2)$$.
- [Theorem 3.4](course-rl-2026-lecture-3.html#theorem-3-4) (Bretagnolle–Huber). $$P(A) + Q(A^c) \ge \frac12 e^{-\mathrm{KL}(P \,\Vert\, Q)}$$ for every event $$A$$.
- [Lemma 3.5](course-rl-2026-lecture-3.html#lemma-3-5) (likelihood ratio of histories). $$d\mathbb P_\nu/d\mathbb P_{\nu'}(h_n) = \prod_t (d\mu_{a_t}/d\mu'_{a_t})(x_t)$$: the policy does not appear.
- [Lemma 3.6](course-rl-2026-lecture-3.html#lemma-3-6) (divergence decomposition). $$\mathrm{KL}(\mathbb P_\nu \,\Vert\, \mathbb P_{\nu'}) = \sum_a \mathbb E_\nu[N_a(n)]\, \mathrm{KL}(\mu_a \,\Vert\, \mu'_a)$$.
- [Definition 3.7](course-rl-2026-lecture-3.html#definition-3-7) (consistency). $$R_n(\pi, \nu)/n^p \to 0$$ for every $$\nu$$ in the class and every $$p > 0$$.
- [Example 3.8](course-rl-2026-lecture-3.html#example-3-8). Always playing arm 1 is not consistent; $$\mathrm{UCB}(1/n^2)$$ is.
- [Definition 3.9](course-rl-2026-lecture-3.html#definition-3-9) (unstructured classes). $$\mathcal E = \mathcal M^K$$, and $$d_a = \inf\{\mathrm{KL}(\mu_a \,\Vert\, \mu') : \mu' \in \mathcal M,\ \mathrm{mean}(\mu') > m^*\}$$.
- [Theorem 3.10](course-rl-2026-lecture-3.html#theorem-3-10) (Lai–Robbins). For consistent policies over $$\mathcal M^K$$, $$\liminf_n \mathbb E_\nu[N_a(n)]/\log n \ge 1/d_a$$, so $$\liminf_n R_n/\log n \ge \sum_{a : \Delta_a > 0} \Delta_a/d_a$$. Restated and proved as [Theorem 4.1](course-rl-2026-lecture-4.html#theorem-4-1).
- [Corollary 3.11](course-rl-2026-lecture-3.html#corollary-3-11) (Gaussian arms). For $$N(m, \sigma^2)$$ arms, $$d_a = \Delta_a^2/(2\sigma^2)$$, so $$\liminf_n R_n/\log n \ge \sum_{a : \Delta_a > 0} 2\sigma^2/\Delta_a$$.
- [Remark 3.12](course-rl-2026-lecture-3.html#remark-3-12). The order in KL matters; unstructured classes matter.

## Lecture 4: Lower bounds at two scales

- [Theorem 4.1](course-rl-2026-lecture-4.html#theorem-4-1) (Lai–Robbins). [Theorem 3.10](course-rl-2026-lecture-3.html#theorem-3-10), restated, with its proof.
- [Definition 4.2](course-rl-2026-lecture-4.html#definition-4-2) (minimax regret). $$R_n^*(\mathcal M^K) = \inf_\pi \sup_{\nu \in \mathcal M^K} R_n(\pi, \nu)$$.
- [Definition 4.3](course-rl-2026-lecture-4.html#definition-4-3) (cost of raising a mean). $$d^\eta = \inf\{\mathrm{KL}(\mu \,\Vert\, \mu') : \mu, \mu' \in \mathcal M,\ \mathrm{mean}(\mu') > \mathrm{mean}(\mu) + \eta\}$$; $$d_a \ge d^{\Delta_a}$$.
- [Theorem 4.4](course-rl-2026-lecture-4.html#theorem-4-4) (minimax lower bound). If the means of $$\mathcal M$$ form an interval, $$R_n^*(\mathcal M^K) \ge \sup_{\Delta > 0} \frac{n\Delta}{8} \exp\big(-\frac{n}{K-1} d^{2\Delta}\big)$$.
- [Corollary 4.5](course-rl-2026-lecture-4.html#corollary-4-5) (quadratic cost). If $$d^{2\Delta} \le C\Delta^2$$ at $$\Delta = \sqrt{(K-1)/(2Cn)}$$, then $$R_n^* \ge \frac{1}{19}\sqrt{(K-1)n/C}$$.
- [Remark 4.6](course-rl-2026-lecture-4.html#remark-4-6) (Gaussian and Bernoulli arms). $$R_n^* \ge (\sigma/27)\sqrt{(K-1)n}$$ for $$N(m, \sigma^2)$$ arms; $$R_n^* \ge \frac{1}{63}\sqrt{(K-1)n}$$ for Bernoulli arms when $$n \ge \frac34(K-1)$$.
- [Lemma 4.7](course-rl-2026-lecture-4.html#lemma-4-7) (from pull counts to worst-case regret). If $$\mathbb E_\nu[N_a(n)] \le A + B/\Delta_a^2$$ for every suboptimal arm, then $$R_n \le 2\sqrt{BKn} + A\sum_a \Delta_a$$.
- [Corollary 4.8](course-rl-2026-lecture-4.html#corollary-4-8) (UCB, worst case). $$R_n \le 8\sigma\sqrt{Kn\log n} + 3\sum_a \Delta_a$$ for $$\sigma$$-sub-Gaussian rewards.

## Lecture 5: Testing by betting

- [Definition 5.1](course-rl-2026-lecture-5.html#definition-5-1) (wealth of a short seller). $$W_s(\lambda, m) = \prod_{i \le s}(1 + \lambda(m - x_i))$$ for $$\lambda \in [0, \Lambda_m]$$, $$\Lambda_m = 1/(1 - m)$$.
- [Definition 5.2](course-rl-2026-lecture-5.html#definition-5-2). $$\varphi_{\mu,m}(\lambda) = \mathbb E_\mu[\log(1 + \lambda(m - X))]$$ and $$K_{\inf}(\mu, m) = \inf\{\mathrm{KL}(\mu \,\Vert\, \nu) : \nu \in \mathcal M_{[0,1]},\ \mathrm{mean}(\nu) \ge m\}$$.
- [Remark 5.3](course-rl-2026-lecture-5.html#remark-5-3). For rewards in $$[0, 1]$$ and $$m^* < 1$$, $$d_a = K_{\inf}(\mu_a, m^*)$$.
- [Lemma 5.4](course-rl-2026-lecture-5.html#lemma-5-4) (Kelly criterion). $$K_{\inf}(\mu, m) = \max_{\lambda \in [0, \Lambda_m]} \varphi_{\mu,m}(\lambda)$$.
- [Lemma 5.5](course-rl-2026-lecture-5.html#lemma-5-5) (Ville's inequality). For a nonnegative supermartingale with $$\mathbb E[M_0] = 1$$, $$\mathbb P(\exists\, n : M_n \ge x) \le 1/x$$.

## Lecture 6: Mixing bets and the K<sub>inf</sub> index policy

- [Lemma 6.1](course-rl-2026-lecture-6.html#lemma-6-1) (mixture of bets). $$\Lambda_m^{-1}\int_0^{\Lambda_m} W_s(\lambda, m)\, d\lambda \ge B_s(m)/(s + 1)$$, where $$B_s(m) = \max_{\lambda \in [0, \Lambda_m]} W_s(\lambda, m)$$.
- [Corollary 6.2](course-rl-2026-lecture-6.html#corollary-6-2) (anytime confidence bound). For i.i.d. prices in $$[0, 1]$$ with mean at least $$m$$, $$\mathbb P(\exists\, s : B_s(m) \ge (s + 1)x) \le 1/x$$.
- [Algorithm 6.3](course-rl-2026-lecture-6.html#algorithm-6-3) (K<sub>inf</sub> index policy). Play an arm with the largest $$U_a(t-1) = \sup\{m \in [0, 1) : B_{s,a}(m) \le (s + 1)n\}$$, $$s = N_a(t-1)$$.
- [Theorem 6.4](course-rl-2026-lecture-6.html#theorem-6-4) (asymptotic optimality). For rewards in $$[0, 1]$$ and $$m^* < 1$$, $$\limsup_n \mathbb E_\nu[N_a(n)]/\log n \le 1/K_{\inf}(\mu_a, m^*)$$, matching the Lai–Robbins bound.

## Lectures 7 and 8: Thompson sampling

- [Definition 7.1](course-rl-2026-lecture-7.html#definition-7-1) (Bayesian bandit). A prior on the parameters $$\theta$$; given $$\theta$$, the environment is $$(\mu_{\theta_1}, \dots, \mu_{\theta_K})$$. The posterior is the conditional law of $$\theta$$ given $$H_t$$.
- [Remark 7.2](course-rl-2026-lecture-7.html#remark-7-2). The prior expresses uncertainty about the environment; here it is part of the policy.
- [Lemma 7.3](course-rl-2026-lecture-7.html#lemma-7-3) (posterior for Bernoulli arms). Under the uniform prior, given $$H_t$$, the $$\theta_a$$ are independent with laws $$\mathrm{Beta}(1 + S_a, 1 + F_a)$$, for any policy.
- [Remark 7.4](course-rl-2026-lecture-7.html#remark-7-4) (other reward laws). With densities $$f(x \mid \vartheta)$$, the posterior has density proportional to $$\prod_{s \le t} f(X_s \mid \vartheta_{A_s})$$ with respect to the prior.
- [Algorithm 7.5](course-rl-2026-lecture-7.html#algorithm-7-5) (Thompson sampling). Draw $$\tilde\theta(t)$$ from the posterior given $$H_{t-1}$$ and play the arm whose reward law $$\mu_{\tilde\theta_a(t)}$$ has the highest mean.
- [Example 7.6](course-rl-2026-lecture-7.html#example-7-6) (Bernoulli arms). Play the arm with the largest sample from $$\mathrm{Beta}(1 + S_a, 1 + F_a)$$.
- [Lemma 7.7](course-rl-2026-lecture-7.html#lemma-7-7) (Beta–Binomial identity). $$\mathbb P(\mathrm{Beta}(\alpha, \beta) > y) = \mathbb P(\mathrm{Bin}(\alpha + \beta - 1, y) \le \alpha - 1)$$ for integers $$\alpha, \beta \ge 1$$.
- [Lemma 7.8](course-rl-2026-lecture-7.html#lemma-7-8) (decomposition). $$\mathbb E[N_a(n)] \le 1 + \sum_{j<n} \mathbb E[1/p_{S_{1,j},F_{1,j}}(y) - 1] + \sum_{j<n} \mathbb P(p_{S_{a,j},F_{a,j}}(y) > 1/n)$$ for $$y \in (m_a, m^*)$$.
- [Lemma 8.1](course-rl-2026-lecture-7.html#lemma-8-1) (Chernoff bound for Bernoulli variables). $$\mathbb P(\mathrm{Bin}(N, y) \le Nq) \le e^{-N\,\mathrm{kl}(q, y)}$$ for $$q \le y$$.
- [Lemma 8.2](course-rl-2026-lecture-7.html#lemma-8-2). $$\sum_{j<n} \mathbb P(p_{S_{a,j},F_{a,j}}(y) > 1/n) \le 1 + \log n/\mathrm{kl}(x, y) + \sum_j e^{-2j(x - m_a)^2}$$ for $$m_a < x < y < m^*$$.
- [Lemma 8.3](course-rl-2026-lecture-7.html#lemma-8-3). If $$m^* < 1$$, then $$\sum_j \mathbb E[1/p_{S_{1,j},F_{1,j}}(y) - 1] < \infty$$.
- [Theorem 8.4](course-rl-2026-lecture-7.html#theorem-8-4) (Thompson sampling attains the Lai–Robbins bound). For Bernoulli arms with $$m^* < 1$$, $$\limsup_n \mathbb E_\nu[N_a(n)]/\log n \le 1/\mathrm{kl}(m_a, m^*)$$.

## Lecture 9: Markov decision processes and the Bellman equation

- [Definition 9.1](course-rl-2026-lecture-9.html#definition-9-1) (Markov decision process). Finite states $$S$$ and actions $$A$$, transition matrices $$P_a$$, reward laws $$\mu_{s,a}$$ with means $$m(s, a)$$, a discount factor $$\gamma \in [0, 1)$$.
- [Example 9.2](course-rl-2026-lecture-9.html#example-9-2) (the machine). Good or worn; run or repair.
- [Definition 9.3](course-rl-2026-lecture-9.html#definition-9-3) (history and policy). Kernels $$\pi_t(a, h_t)$$; Markov, stationary $$\pi(a, s)$$, deterministic stationary $$\pi(s)$$.
- [Definition 9.4](course-rl-2026-lecture-9.html#definition-9-4) (value of a policy). $$V_\pi(s) = \sum_{t \ge 1} \gamma^{t-1}\, \mathbb E_{\pi,s}[X_t]$$.
- [Remark 9.5](course-rl-2026-lecture-9.html#remark-9-5). In Lectures 9 and 10 the MDP is known: planning, not learning.
- [Definition 9.6](course-rl-2026-lecture-9.html#definition-9-6) (notation). $$m_\pi(s) = \sum_a \pi(a, s)\, m(s, a)$$ and $$P_\pi(s, s') = \sum_a \pi(a, s)\, P_a(s, s')$$ for stationary $$\pi$$.
- [Lemma 9.7](course-rl-2026-lecture-9.html#lemma-9-7). Under a stationary policy, $$(S_t)$$ is a Markov chain with transition matrix $$P_\pi$$, and $$\mathbb E_{\pi,s}[X_t] = (P_\pi^{t-1} m_\pi)(s)$$.
- [Theorem 9.8](course-rl-2026-lecture-9.html#theorem-9-8) (Bellman equation). $$V_\pi = m_\pi + \gamma P_\pi V_\pi$$ for stationary $$\pi$$.
- [Definition 9.9](course-rl-2026-lecture-9.html#definition-9-9) (Bellman operator). $$T_\pi V = m_\pi + \gamma P_\pi V$$.
- [Lemma 9.10](course-rl-2026-lecture-9.html#lemma-9-10) (contraction). $$\lVert T_\pi U - T_\pi V \rVert \le \gamma \lVert U - V \rVert$$ in the maximum norm.
- [Theorem 9.11](course-rl-2026-lecture-9.html#theorem-9-11) (policy evaluation). $$V_\pi$$ is the unique fixed point of $$T_\pi$$; $$\lVert T_\pi^k V_0 - V_\pi \rVert \le \gamma^k \lVert V_0 - V_\pi \rVert$$; $$V_\pi = (I - \gamma P_\pi)^{-1} m_\pi$$.
- [Lemma 9.12](course-rl-2026-lecture-9.html#lemma-9-12) (likelihood ratio of histories). $$d\mathbb P/d\mathbb P'$$ is a product of reward likelihood ratios and transition ratios; the policy factors cancel.
- [Definition 9.13](course-rl-2026-lecture-9.html#definition-9-13) (visit counts). $$N_{s,a}(n) = \sum_{t \le n} \mathbf 1\{(S_t, A_t) = (s, a)\}$$.
- [Lemma 9.14](course-rl-2026-lecture-9.html#lemma-9-14) (divergence decomposition). $$\mathrm{KL}(\mathbb P \,\Vert\, \mathbb P') = \sum_{s,a} \mathbb E[N_{s,a}(n)] \big(\mathrm{KL}(\mu_{s,a} \,\Vert\, \mu'_{s,a}) + \mathrm{KL}(P_a(s, \cdot) \,\Vert\, P'_a(s, \cdot))\big)$$.

## Lecture 10: Dynamic programming

- [Definition 10.1](course-rl-2026-lecture-10.html#definition-10-1) (optimal value). $$V^*(s) = \sup_\pi V_\pi(s)$$ over all policies; $$\pi$$ is optimal if $$V_\pi = V^*$$.
- [Definition 10.2](course-rl-2026-lecture-10.html#definition-10-2) (Bellman optimality operator, greedy policies). $$(TV)(s) = \max_a \big(m(s, a) + \gamma \sum_{s'} P_a(s, s') V(s')\big)$$; a deterministic stationary $$\pi$$ is greedy with respect to $$V$$ if $$T_\pi V = TV$$.
- [Lemma 10.3](course-rl-2026-lecture-10.html#lemma-10-3) (monotone contraction). $$U \le V$$ implies $$TU \le TV$$ and $$T_\pi U \le T_\pi V$$; $$\lVert TU - TV \rVert \le \gamma \lVert U - V \rVert$$.
- [Lemma 10.4](course-rl-2026-lecture-10.html#lemma-10-4) (value iteration). $$V = TV$$ has a unique solution $$W$$, and $$\lVert T^k V_0 - W \rVert \le \gamma^k \lVert V_0 - W \rVert$$.
- [Lemma 10.5](course-rl-2026-lecture-10.html#lemma-10-5). If $$TV \le V$$, then $$V_\pi \le V$$ for every policy $$\pi$$.
- [Theorem 10.6](course-rl-2026-lecture-10.html#theorem-10-6) (Bellman optimality). $$V^* = W$$; every policy greedy with respect to $$V^*$$ is optimal; a deterministic stationary $$\pi$$ is optimal if and only if it is greedy with respect to $$V_\pi$$.
- [Lemma 10.7](course-rl-2026-lecture-10.html#lemma-10-7) (policy improvement). If $$\pi'$$ is greedy with respect to $$V_\pi$$, then $$V_{\pi'} \ge V_\pi$$, and $$V_{\pi'} = V_\pi$$ only if $$\pi$$ is optimal.
- [Remark 10.8](course-rl-2026-lecture-10.html#remark-10-8) (value iteration looks ahead $$k$$ rounds). $$(T^k 0)(s)$$ is the largest value of the first $$k$$ rounds over all policies.
- [Remark 10.9](course-rl-2026-lecture-10.html#remark-10-9) (from planning to learning). $$Q^*(s, a) = m(s, a) + \gamma \sum_{s'} P_a(s, s') V^*(s')$$; playing an action with the largest $$Q^*(s, a)$$ is optimal.
- [Proposition 10.10](course-rl-2026-lecture-10.html#proposition-10-10) (the smallest excessive function). $$V$$ is excessive if $$TV \le V$$; $$V^*$$ is the smallest excessive function.
- [Theorem 10.11](course-rl-2026-lecture-10.html#theorem-10-11) (optimal stopping). The optimal value is the Snell envelope of $$g$$, the smallest $$V \ge g$$ with $$V \ge \gamma q V$$; it is optimal to stop on first entering $$\{V^* = g\}$$.
- [Proposition 10.12](course-rl-2026-lecture-10.html#proposition-10-12) (a fair random walk). For $$g \ge 0$$, the Snell envelope increases to the concave majorant of $$g$$ as $$\gamma \uparrow 1$$.
