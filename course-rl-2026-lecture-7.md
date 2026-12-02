---
layout: default
title: "Lectures 7 and 8: Thompson sampling"
description: "Notes for Lectures 7 and 8 of Advanced Probabilistic Methods Related to Reinforcement Learning (TU Berlin, Winter 2026/27): Bayesian bandits, Thompson sampling, and a proof that for Bernoulli arms it attains the Lai–Robbins bound."
nav: "teaching"
body_class: "course notes"
math: true
sims: true
---
# Lectures 7 and 8: Thompson sampling

[Advanced Probabilistic Methods Related to Reinforcement Learning](course-rl-2026.html) · TU Berlin · Winter 2026/27 · Lectures of 24 November and 1 December 2026
{: .lede}

These notes cover the seventh lecture (Sections 1 to 4) and the eighth (Sections 5 and 6): Thompson sampling, a policy that explores by sampling from a posterior, and a proof that for Bernoulli arms it attains the Lai–Robbins bound ([Theorem 8.4](#theorem-8-4)).

Please report any errors or unclear points, in the lecture or by email.

## 1. Recap

In Lecture 6, the K<sub>inf</sub> index policy ([Algorithm 6.3](course-rl-2026-lecture-6.html#algorithm-6-3)) attained the Lai–Robbins bound for rewards in $$[0, 1]$$ ([Theorem 6.4](course-rl-2026-lecture-6.html#theorem-6-4)). Today: an optimal policy for Bernoulli arms that computes no confidence bound at all.

## 2. Bayesian bandits

**Definition 7.1 (Bayesian bandit).** Fix a probability measure $$\mu_x$$ on $$\mathbb R$$ for each $$x \in \mathbb R$$, such that $$x \mapsto \mu_x(B)$$ is measurable for every Borel set $$B$$. A *Bayesian bandit* is a stochastic bandit model whose environment is itself random. Parameters $$\theta = (\theta_1, \dots, \theta_K)$$ are drawn from a probability law on $$\mathbb R^K$$ called the *prior*. Then, given $$\theta$$, the environment is $$\nu = (\mu_{\theta_1}, \dots, \mu_{\theta_K})$$: the learner plays a policy $$\pi$$, so that $$\mathbb P(A_t = a \mid \theta, H_{t-1}) = \pi_t(a, H_{t-1})$$, and for every Borel set $$B$$,
{: #definition-7-1}

$$
\mathbb P(X_t \in B \mid \theta, H_{t-1}, A_t) = \mu_{\theta_{A_t}}(B).
$$

The *posterior* after $$t$$ rounds is the conditional law of $$\theta$$ given the history $$H_t$$. A *posterior probability* is a probability computed under the posterior: for example, the posterior probability that arm $$a$$ has the highest mean.

**Remark 7.2.** The randomness of the environment reflects our uncertainty about it, often together with an assumption that the reward laws have a specific form. Here the prior is part of the policy, chosen by the learner: in Sections 4 to 6 the environment is fixed, and [Theorem 8.4](#theorem-8-4) holds in every fixed environment.
{: #remark-7-2}

**Bernoulli arms.** For the rest of these notes, $$\theta \in [0, 1]^K$$ and $$\mu_x = \mathrm{Ber}(x)$$: we know that the arms are Bernoulli, but need to find out which Bernoulli. A drug either works or it does not; a user either likes a post or does not. The prior is uniform on $$[0, 1]^K$$.

Recall that for $$\alpha, \beta > 0$$ the law $$\mathrm{Beta}(\alpha, \beta)$$ has density $$x^{\alpha-1}(1 - x)^{\beta-1}/B(\alpha, \beta)$$ on $$[0, 1]$$, where

$$
B(\alpha, \beta) = \int_0^1 x^{\alpha-1}(1 - x)^{\beta-1}\, dx = \frac{\Gamma(\alpha)\Gamma(\beta)}{\Gamma(\alpha + \beta)}
$$

is a normalising constant. $$\mathrm{Beta}(1, 1)$$ is the uniform law.

**Lemma 7.3 (posterior for Bernoulli arms).** Consider a Bayesian bandit with $$K$$ Bernoulli arms and the uniform prior, and any policy $$\pi$$. Given the history $$H_t$$, the parameters $$\theta_1, \dots, \theta_K$$ are independent, and $$\theta_a$$ has law $$\mathrm{Beta}(1 + S_a, 1 + F_a)$$, where $$S_a$$ and $$F_a$$ are the numbers of successes and failures of arm $$a$$ in $$H_t$$.
{: #lemma-7-3}

*Proof.* Let $$h_t = (a_1, x_1, \dots, a_t, x_t)$$ be a history with $$\mathbb P(H_t = h_t) > 0$$, write $$h_{s-1}$$ for its first $$2(s-1)$$ entries, and let $$S_a$$ and $$F_a$$ be the numbers of successes and failures of arm $$a$$ in $$h_t$$. By [Definition 7.1](#definition-7-1), as in the formula for the law of the history after [Definition 1.3](course-rl-2026-lecture-1.html#definition-1-3),

$$
\begin{aligned} \mathbb P(H_t = h_t \mid \theta) &= \prod_{s=1}^t \pi_s(a_s, h_{s-1})\, \theta_{a_s}^{\mathbf 1\{x_s = 1\}}(1 - \theta_{a_s})^{\mathbf 1\{x_s = 0\}} \\ &= \prod_{s=1}^t \pi_s(a_s, h_{s-1}) \prod_{a=1}^K \theta_a^{S_a}(1 - \theta_a)^{F_a}. \end{aligned}
$$

Let $$B = B_1 \times \dots \times B_K$$ with Borel sets $$B_a \subseteq [0, 1]$$. Since $$\theta$$ is uniform on $$[0, 1]^K$$, the policy factors, which do not depend on $$\theta$$, cancel:

$$
\begin{aligned} \mathbb P(\theta \in B \mid H_t = h_t) &= \frac{\int_B \prod_{a=1}^K \vartheta_a^{S_a}(1 - \vartheta_a)^{F_a}\, d\vartheta}{\int_{[0,1]^K} \prod_{a=1}^K \vartheta_a^{S_a}(1 - \vartheta_a)^{F_a}\, d\vartheta} \\ &= \prod_{a=1}^K \frac{\int_{B_a} \vartheta^{S_a}(1 - \vartheta)^{F_a}\, d\vartheta}{B(1 + S_a, 1 + F_a)}. \end{aligned}
$$

This is the probability that independent random variables with laws $$\mathrm{Beta}(1 + S_a, 1 + F_a)$$, $$a = 1, \dots, K$$, lie in $$B_1, \dots, B_K$$. Product sets determine a law on $$[0, 1]^K$$. $$\square$$

**Remark 7.4 (other reward laws).** The same argument works for arms that are not Bernoulli. If each $$\mu_x$$ has a density $$f(\cdot \mid x)$$ with respect to a common measure $$\lambda$$ (counting measure on $$\{0, 1\}$$ above, Lebesgue measure for Gaussian arms), then given $$H_t$$ the posterior has density proportional to $$\prod_{s=1}^t f(X_s \mid \vartheta_{A_s})$$ with respect to the prior: the policy factors cancel as before.
{: #remark-7-4}

## 3. Thompson sampling

**Algorithm 7.5 (Thompson sampling).** For a Bayesian bandit with a given prior, in each round $$t$$:
{: #algorithm-7-5}

1. Draw a sample $$\tilde\theta(t) = (\tilde\theta_1(t), \dots, \tilde\theta_K(t))$$ from the posterior of $$\theta$$ given $$H_{t-1}$$. On the reward table ([Definition 2.2](course-rl-2026-lecture-2.html#definition-2-2)), the sample is a function of $$H_{t-1}$$ and the uniform $$U_t$$ ([Exercise 7.1](course-rl-2026-sheet-7.html#exercise-7-1)).
2. Play an arm $$A_t = a$$ whose reward law $$\mu_{\tilde\theta_a(t)}$$ has the highest mean, ties broken in favour of the smallest arm.

Given $$H_{t-1}$$, the sample $$\tilde\theta(t)$$ has the law of $$\theta$$, so arm $$a$$ is played with the posterior probability that $$\mu_{\theta_a}$$ has the highest mean.

**Example 7.6 (Bernoulli arms).** For Bernoulli arms with the uniform prior, by [Lemma 7.3](#lemma-7-3), step 1 draws $$\tilde\theta_a(t)$$ from $$\mathrm{Beta}(1 + S_a, 1 + F_a)$$, independently for each arm $$a$$, where $$S_a$$ and $$F_a$$ are counted in $$H_{t-1}$$. Since the mean of $$\mathrm{Ber}(\tilde\theta_a(t))$$ is $$\tilde\theta_a(t)$$, we play the arm with the largest Beta sample.
{: #example-7-6}

**Try it.** Draw from the posteriors of three arms with a fixed history. Unlike [UCB](course-rl-2026-lecture-2.html#algorithm-2-5), Thompson sampling is random: the same history can lead to different arms.

{% include sim-ts.html %}

Three Bernoulli arms with the uniform prior; the history gives each arm's successes and pulls. The curves are the posterior densities, scaled to the same height. The probability of being chosen is computed by numerical integration. [UCB](course-rl-2026-lecture-2.html#algorithm-2-5) is $$\mathrm{UCB}(1/n^2)$$ with $$n = 1000$$ and $$\sigma = \frac12$$.
{: .caption}

**Try it.** Run Thompson sampling and $$\mathrm{UCB}(1/n^2)$$ side by side, on the same rewards, and watch which arms are sampled.

{% include sim-ts-run.html %}

Three Bernoulli arms and $$n = 1000$$. Each arm has a row per policy, labelled with its number of pulls. The strips show the arm each policy played in each round.
{: .caption}

## 4. Two tools

From now on the environment $$\nu = (\mathrm{Ber}(m_1), \dots, \mathrm{Ber}(m_K))$$ is fixed, and Thompson sampling uses the uniform prior ([Example 7.6](#example-7-6)). We work on the reward table: for an arm $$b$$ and $$j \ge 0$$, let $$S_{b,j} = Y_{b,1} + \dots + Y_{b,j}$$ and $$F_{b,j} = j - S_{b,j}$$ be the numbers of successes and failures in its first $$j$$ pulls.

**Lemma 7.7 (Beta–Binomial identity).** For integers $$\alpha, \beta \ge 1$$ and $$y \in [0, 1]$$,
{: #lemma-7-7}

$$
\mathbb P\big(\mathrm{Beta}(\alpha, \beta) > y\big) = \mathbb P\big(\mathrm{Bin}(\alpha + \beta - 1, y) \le \alpha - 1\big).
$$

*Proof.* Set $$N = \alpha + \beta - 1$$, let $$U_1, \dots, U_N$$ be i.i.d. uniform on $$[0, 1]$$, and let $$V$$ be the $$\alpha$$-th smallest of them. On the one hand, $$V > y$$ exactly when at most $$\alpha - 1$$ of the $$U_i$$ are at most $$y$$, so

$$
\mathbb P(V > y) = \mathbb P\big(\#\{i : U_i \le y\} \le \alpha - 1\big) = \mathbb P\big(\mathrm{Bin}(N, y) \le \alpha - 1\big).
$$

On the other hand, almost surely the $$U_i$$ are distinct, and by symmetry each is equally likely to be the $$\alpha$$-th smallest, so

$$
\mathbb P(V > y) = N\, \mathbb P\big(U_1 > y,\ \text{exactly } \alpha - 1 \text{ of } U_2, \dots, U_N \text{ are below } U_1\big) = N \int_y^1 \binom{N-1}{\alpha-1} x^{\alpha-1}(1 - x)^{\beta-1}\, dx.
$$

Since $$N\binom{N-1}{\alpha-1} = \frac{(\alpha + \beta - 1)!}{(\alpha - 1)!\,(\beta - 1)!} = \frac{1}{B(\alpha, \beta)}$$, this is $$\mathbb P(\mathrm{Beta}(\alpha, \beta) > y)$$. $$\square$$

**The probability of a high sample.** For integers $$s, f \ge 0$$ and $$y \in (0, 1)$$, let $$p_{s,f}(y)$$ be the probability that a sample from the posterior after $$s$$ successes and $$f$$ failures exceeds $$y$$. By [Lemma 7.3](#lemma-7-3) and [Lemma 7.7](#lemma-7-7),

$$
p_{s,f}(y) = \mathbb P\big(\mathrm{Beta}(1 + s, 1 + f) > y\big) = \mathbb P\big(\mathrm{Bin}(s + f + 1, y) \le s\big).
$$

So $$p_{s,f}(y) \ge (1 - y)^{s+f+1} > 0$$, and $$p_{s,f}(y)$$ increases with $$s$$ when $$s + f$$ is fixed. If arm $$b$$ has been pulled $$j$$ times before round $$t$$, then $$\mathbb P(\tilde\theta_b(t) > y \mid H_{t-1}) = p_{S_{b,j},F_{b,j}}(y)$$.

**Lemma 7.8 (decomposition).** Let arm 1 be an optimal arm, $$a$$ an arm with $$\Delta_a > 0$$, and $$y \in (m_a, m^*)$$. Then Thompson sampling satisfies
{: #lemma-7-8}

$$
\mathbb E[N_a(n)] \le 1 + \sum_{j=0}^{n-1} \mathbb E\Big[\frac{1}{p_{S_{1,j},F_{1,j}}(y)} - 1\Big] + \sum_{j=0}^{n-1} \mathbb P\Big(p_{S_{a,j},F_{a,j}}(y) > \frac1n\Big).
$$

The first sum counts rounds in which the optimal arm's sample is too low, and the second rounds in which arm $$a$$'s sample is too high.

*Proof.* Given $$H_{t-1}$$, the samples $$\tilde\theta_b(t)$$, $$b \in [K]$$, are independent. We split the rounds into those where $$\tilde\theta_a(t) > y$$ and those where $$\tilde\theta_a(t) \le y$$.

*Rounds with $$\tilde\theta_a(t) > y$$.* Either $$\mathbb P(\tilde\theta_a(t) > y \mid H_{t-1}) > 1/n$$, or this conditional probability is at most $$1/n$$ and $$\tilde\theta_a(t) > y$$:

$$
\begin{aligned} \mathbf 1\{A_t = a,\ \tilde\theta_a(t) > y\} &\le \mathbf 1\Big\{A_t = a,\ \mathbb P(\tilde\theta_a(t) > y \mid H_{t-1}) > \frac1n\Big\} \\ &\quad + \mathbf 1\Big\{\mathbb P(\tilde\theta_a(t) > y \mid H_{t-1}) \le \frac1n,\ \tilde\theta_a(t) > y\Big\}. \end{aligned}
$$

When we sum over $$t$$, on the rounds with $$A_t = a$$ the count $$N_a(t-1)$$ takes each value $$j$$ at most once, and then $$\mathbb P(\tilde\theta_a(t) > y \mid H_{t-1}) = p_{S_{a,j},F_{a,j}}(y)$$. So the first indicators add up to at most $$\sum_{j=0}^{n-1} \mathbf 1\{p_{S_{a,j},F_{a,j}}(y) > 1/n\}$$. Given $$H_{t-1}$$, the second has conditional expectation at most $$1/n$$. Therefore

$$
\sum_{t=1}^n \mathbb P\big(A_t = a,\ \tilde\theta_a(t) > y\big) \le 1 + \sum_{j=0}^{n-1} \mathbb P\Big(p_{S_{a,j},F_{a,j}}(y) > \frac1n\Big).
$$

*Rounds with $$\tilde\theta_a(t) \le y$$.* Let $$E_t$$ be the event that $$\tilde\theta_a(t) \le y$$ and $$\tilde\theta_a(t) \ge \tilde\theta_b(t)$$ for every $$b \ne 1$$. If arm $$a$$ is played and $$\tilde\theta_a(t) \le y$$, then $$\tilde\theta_1(t) \le y$$ and $$E_t$$ occurs. If $$E_t$$ occurs and $$\tilde\theta_1(t) > y$$, then arm 1 is played. Given $$H_{t-1}$$, $$\tilde\theta_1(t)$$ is independent of $$E_t$$. Hence

$$
\begin{aligned} \mathbb P(A_t = a,\ \tilde\theta_a(t) \le y \mid H_{t-1}) &\le \mathbb P(E_t,\ \tilde\theta_1(t) \le y \mid H_{t-1}) \\ &= \mathbb P(E_t \mid H_{t-1})\, \mathbb P(\tilde\theta_1(t) \le y \mid H_{t-1}) \\ &= \frac{\mathbb P(\tilde\theta_1(t) \le y \mid H_{t-1})}{\mathbb P(\tilde\theta_1(t) > y \mid H_{t-1})}\, \mathbb P(E_t,\ \tilde\theta_1(t) > y \mid H_{t-1}) \\ &\le \frac{\mathbb P(\tilde\theta_1(t) \le y \mid H_{t-1})}{\mathbb P(\tilde\theta_1(t) > y \mid H_{t-1})}\, \mathbb P(A_t = 1 \mid H_{t-1}). \end{aligned}
$$

Take expectations and sum over $$t$$. The ratio is determined by $$H_{t-1}$$, so by the tower property we may replace $$\mathbb P(A_t = 1 \mid H_{t-1})$$ by $$\mathbf 1\{A_t = 1\}$$. In a round with $$A_t = 1$$ and $$j = N_1(t-1)$$, the ratio equals $$(1 - p_{S_{1,j},F_{1,j}}(y))/p_{S_{1,j},F_{1,j}}(y)$$, and each $$j \in \{0, \dots, n-1\}$$ occurs in at most one such round. Therefore

$$
\sum_{t=1}^n \mathbb P\big(A_t = a,\ \tilde\theta_a(t) \le y\big) \le \sum_{j=0}^{n-1} \mathbb E\Big[\frac{1 - p_{S_{1,j},F_{1,j}}(y)}{p_{S_{1,j},F_{1,j}}(y)}\Big] = \sum_{j=0}^{n-1} \mathbb E\Big[\frac{1}{p_{S_{1,j},F_{1,j}}(y)} - 1\Big].
$$

Since $$\mathbb E[N_a(n)] = \sum_{t=1}^n \mathbb P(A_t = a)$$, adding the two bounds proves the lemma. $$\square$$

## 5. A Chernoff bound with kl

For the constant of the Lai–Robbins bound we need the exact exponent of a binomial tail. As in [Remark 3.12](course-rl-2026-lecture-3.html#remark-3-12), $$\mathrm{kl}(q, y) = \mathrm{KL}(\mathrm{Ber}(q) \,\Vert\, \mathrm{Ber}(y))$$.

**Lemma 8.1 (Chernoff bound for Bernoulli variables).** For $$N \ge 1$$, $$y \in (0, 1)$$ and $$q \in [0, y]$$,
{: #lemma-8-1}

$$
\mathbb P\big(\mathrm{Bin}(N, y) \le Nq\big) \le \exp\big(-N\, \mathrm{kl}(q, y)\big), \qquad \text{where } \mathrm{kl}(q, y) = q\log\frac qy + (1 - q)\log\frac{1 - q}{1 - y},
$$

with $$0 \log 0 = 0$$.

*Proof.* Let $$B$$ have law $$\mathrm{Bin}(N, y)$$. For $$\lambda \ge 0$$, by Markov's inequality,

$$
\begin{aligned} \mathbb P(B \le Nq) &= \mathbb P\big(e^{-\lambda B} \ge e^{-\lambda Nq}\big) \le e^{\lambda Nq}\, \mathbb E[e^{-\lambda B}] \\ &= e^{\lambda Nq} \sum_{j=0}^N \binom Nj y^j (1 - y)^{N-j} e^{-\lambda j} = \big(e^{\lambda q}(1 - y + ye^{-\lambda})\big)^N. \end{aligned}
$$

If $$q = 0$$, let $$\lambda \to \infty$$: the bound tends to $$(1 - y)^N = e^{-N\,\mathrm{kl}(0, y)}$$. If $$q > 0$$, choose $$\lambda$$ with $$e^{-\lambda} = \frac{q(1 - y)}{y(1 - q)}$$, which is at most $$1$$ since $$q \le y$$. Then

$$
\begin{aligned} e^{\lambda q}(1 - y + ye^{-\lambda}) &= \Big(\frac{y(1 - q)}{q(1 - y)}\Big)^q \Big(1 - y + \frac{q(1 - y)}{1 - q}\Big) = \Big(\frac{y(1 - q)}{q(1 - y)}\Big)^q \frac{1 - y}{1 - q} \\ &= \Big(\frac yq\Big)^q \Big(\frac{1 - y}{1 - q}\Big)^{1-q} = e^{-\mathrm{kl}(q, y)}. \qquad \square \end{aligned}
$$

## 6. Thompson sampling attains the Lai–Robbins bound

We bound the two sums of [Lemma 7.8](#lemma-7-8). Throughout, arm 1 is optimal and $$\Delta_a > 0$$.

**Lemma 8.2 (arm a is not overestimated too often).** For all $$x, y$$ with $$m_a < x < y < m^*$$,
{: #lemma-8-2}

$$
\sum_{j=0}^{n-1} \mathbb P\Big(p_{S_{a,j},F_{a,j}}(y) > \frac1n\Big) \le 1 + \frac{\log n}{\mathrm{kl}(x, y)} + \sum_{j=0}^\infty e^{-2j(x - m_a)^2}.
$$

*Proof.* Suppose $$S_{a,j} \le jx$$. Since $$p_{s,f}(y)$$ increases with $$s$$ when $$s + f$$ is fixed, [Lemma 8.1](#lemma-8-1) with $$q = x < y$$ gives

$$
p_{S_{a,j},F_{a,j}}(y) = \mathbb P\big(\mathrm{Bin}(j + 1, y) \le S_{a,j}\big) \le \mathbb P\big(\mathrm{Bin}(j + 1, y) \le (j + 1)x\big) \le e^{-(j+1)\,\mathrm{kl}(x, y)},
$$

which is at most $$1/n$$ if $$j + 1 \ge \log n/\mathrm{kl}(x, y)$$. Meanwhile $$S_{a,j}$$ has law $$\mathrm{Bin}(j, m_a)$$, and Bernoulli variables are $$\frac12$$-sub-Gaussian ([Lemma 1.9](course-rl-2026-lecture-1.html#lemma-1-9)(b)), so by [Theorem 1.10](course-rl-2026-lecture-1.html#theorem-1-10), $$\mathbb P(S_{a,j} > jx) \le e^{-2j(x - m_a)^2}$$. Therefore

$$
\begin{aligned} \sum_{j=0}^{n-1} \mathbb P\Big(p_{S_{a,j},F_{a,j}}(y) > \frac1n\Big) &\le \#\Big\{j \ge 0 : j + 1 < \frac{\log n}{\mathrm{kl}(x, y)}\Big\} + \sum_{j=0}^\infty \mathbb P(S_{a,j} > jx) \\ &\le 1 + \frac{\log n}{\mathrm{kl}(x, y)} + \sum_{j=0}^\infty e^{-2j(x - m_a)^2}. \qquad \square \end{aligned}
$$

**Lemma 8.3 (the optimal arm is not underestimated too often).** Assume $$m^* < 1$$. Then for every $$y \in (m_a, m^*)$$,
{: #lemma-8-3}

$$
\sum_{j=0}^\infty \mathbb E\Big[\frac{1}{p_{S_{1,j},F_{1,j}}(y)} - 1\Big] < \infty.
$$

*Proof.* Since arm 1 is optimal, $$S_{1,j}$$ has law $$\mathrm{Bin}(j, m^*)$$. We split the expectation according to the value $$s$$ of $$S_{1,j}$$; then $$F_{1,j} = j - s$$. For $$u \in [0, 1]$$ consider

$$
g(u) = u \log\frac{m^*}{y} + (1 - u)\log\frac{1 - m^*}{1 - y}.
$$

It is finite since $$m^* < 1$$, and increasing in $$u$$ since $$m^* > y$$. At $$u = y$$, $$g(y) = -\mathrm{kl}(y, m^*) < 0$$, and at $$u = m^*$$, $$g(m^*) = \mathrm{kl}(m^*, y) > 0$$. So by the intermediate value theorem we can fix $$q \in (y, m^*)$$ with $$g(q) = -\mathrm{kl}(y, m^*)/2$$.

*Few successes, $$s < jq$$.* Here $$p_{s,j-s}(y) \ge \mathbb P(\mathrm{Bin}(j + 1, y) = s)$$, so

$$
\begin{aligned} \frac{\mathbb P(S_{1,j} = s)}{p_{s,j-s}(y)} &\le \frac{\binom js (m^*)^s (1 - m^*)^{j-s}}{\binom{j+1}s y^s (1 - y)^{j+1-s}} = \frac{j + 1 - s}{j + 1} \cdot \frac{1}{1 - y}\Big(\frac{m^*}{y}\Big)^s \Big(\frac{1 - m^*}{1 - y}\Big)^{j-s} \\ &\le \frac{e^{j g(s/j)}}{1 - y} \le \frac{e^{j g(q)}}{1 - y} = \frac{e^{-j\,\mathrm{kl}(y, m^*)/2}}{1 - y}, \end{aligned}
$$

since $$g$$ is increasing and $$s/j < q$$. There are at most $$j + 1$$ such values of $$s$$, so, dropping the $$-1$$,

$$
\sum_{j=0}^\infty \mathbb E\Big[\Big(\frac{1}{p_{S_{1,j},F_{1,j}}(y)} - 1\Big)\mathbf 1\{S_{1,j} < jq\}\Big] \le \frac{1}{1 - y}\sum_{j=0}^\infty (j + 1)\, e^{-j\,\mathrm{kl}(y, m^*)/2} < \infty.
$$

*Many successes, $$s \ge jq$$.* Then $$1 - p_{s,j-s}(y) = \mathbb P(\mathrm{Bin}(j + 1, y) > s) \le \mathbb P\big(\mathrm{Bin}(j + 1, y) - (j + 1)y \ge j(q - y) - y\big)$$. For $$j \ge 2/(q - y)$$ we have $$j(q - y) - y \ge j(q - y)/2$$, so [Theorem 1.10](course-rl-2026-lecture-1.html#theorem-1-10), for $$j + 1$$ Bernoulli variables, gives

$$
1 - p_{s,j-s}(y) \le \exp\Big(-\frac{j^2(q - y)^2}{2(j + 1)}\Big) \le e^{-j(q - y)^2/4}.
$$

For all $$j$$ large enough this is at most $$\frac12$$, so $$p_{s,j-s}(y) \ge \frac12$$ and

$$
\frac{1}{p_{s,j-s}(y)} - 1 = \frac{1 - p_{s,j-s}(y)}{p_{s,j-s}(y)} \le 2\big(1 - p_{s,j-s}(y)\big) \le 2e^{-j(q - y)^2/4},
$$

which is summable in $$j$$. For each of the finitely many remaining $$j$$, the expectation is at most $$(1 - y)^{-(j+1)} < \infty$$, since $$p_{s,f}(y) \ge (1 - y)^{s+f+1}$$. Adding the two cases proves the lemma. $$\square$$

**Theorem 8.4 (Thompson sampling attains the Lai–Robbins bound).** Let $$\nu = (\mathrm{Ber}(m_1), \dots, \mathrm{Ber}(m_K))$$ with $$m^* < 1$$. Then Thompson sampling with the uniform prior ([Example 7.6](#example-7-6)) satisfies, for every arm $$a$$ with $$\Delta_a > 0$$,
{: #theorem-8-4}

$$
\limsup_{n \to \infty} \frac{\mathbb E_\nu[N_a(n)]}{\log n} \le \frac{1}{\mathrm{kl}(m_a, m^*)}.
$$

By [Remark 3.12](course-rl-2026-lecture-3.html#remark-3-12) and [Theorem 4.1](course-rl-2026-lecture-4.html#theorem-4-1) (Lai–Robbins), no policy that is consistent over Bernoulli arms does better.

*Proof.* Fix $$x, y$$ with $$m_a < x < y < m^*$$. By [Lemma 7.8](#lemma-7-8), [Lemma 8.2](#lemma-8-2) and [Lemma 8.3](#lemma-8-3), $$\mathbb E_\nu[N_a(n)] \le C + \log n/\mathrm{kl}(x, y)$$, where $$C$$ does not depend on $$n$$. So

$$
\limsup_{n \to \infty} \frac{\mathbb E_\nu[N_a(n)]}{\log n} \le \frac{1}{\mathrm{kl}(x, y)}.
$$

Since $$\mathrm{kl}$$ is continuous, letting $$x \downarrow m_a$$ and then $$y \uparrow m^*$$ gives the theorem. $$\square$$

**Where the assumptions are used.** Bernoulli rewards and the uniform prior: [Lemma 7.3](#lemma-7-3) and [Lemma 7.7](#lemma-7-7), which turn posterior probabilities into binomial tails. $$m^* < 1$$: [Lemma 8.3](#lemma-8-3), where $$\log(1 - m^*)$$ must be finite. Independent rewards on each arm: $$S_{a,j}$$ and $$S_{1,j}$$ are binomial, in [Lemma 8.2](#lemma-8-2) and [Lemma 8.3](#lemma-8-3). The prior is never assumed to be the law of the means: the environment is fixed.

## 7. Next lecture

Lecture 9 turns to Markov decision processes, where actions also change the state of the world.

## Check yourself

Six true-or-false questions on these lectures. Decide, then click to see the reasoning; nothing is recorded.

{% include quiz-lecture-7.html %}

## Reading

- W. R. Thompson, On the likelihood that one unknown probability exceeds another in view of the evidence of two samples, *Biometrika* 25 (1933), 285–294: the original proposal.
- S. Agrawal and N. Goyal, Analysis of Thompson sampling for the multi-armed bandit problem, *COLT* 2012, and Near-optimal regret bounds for Thompson sampling, *Journal of the ACM* 64 (2017): the decomposition of [Lemma 7.8](#lemma-7-8) and the coin trick of [Exercise 7.7](course-rl-2026-sheet-7.html#exercise-7-7).
- E. Kaufmann, N. Korda and R. Munos, Thompson sampling: an asymptotically optimal finite-time analysis, *ALT* 2012: the first proof of [Theorem 8.4](#theorem-8-4).
- T. Lattimore and C. Szepesvári, *Bandit Algorithms*, Cambridge University Press, 2020, freely available [online](https://tor-lattimore.com/downloads/book/book.pdf): Chapter 36 (Thompson sampling).

<nav class="notes-nav" aria-label="Course notes"><a href="course-rl-2026-lecture-6.html">← Lecture 6</a><a href="course-rl-2026-sheet-7.html">Exercise Sheet 7</a><a href="course-rl-2026-results.html">Results so far</a><a href="course-rl-2026.html">Course page</a></nav>
