---
layout: default
title: "Exercise Sheet 7"
description: "Exercise Sheet 7 for Advanced Probabilistic Methods Related to Reinforcement Learning (TU Berlin, Winter 2026/27): Thompson sampling from one uniform, by hand, with the wrong prior or a Beta prior, for Gaussian arms, and for rewards in [0, 1]."
nav: "teaching"
body_class: "course notes"
math: true
---
# Exercise Sheet 7

[Advanced Probabilistic Methods Related to Reinforcement Learning](course-rl-2026.html) · TU Berlin · Winter 2026/27
{: .lede}

Notation as in the [Lectures 7 and 8 notes](course-rl-2026-lecture-7.html). Thompson sampling means [Algorithm 7.5](course-rl-2026-lecture-7.html#algorithm-7-5); for Bernoulli arms with the uniform prior, it is [Example 7.6](course-rl-2026-lecture-7.html#example-7-6).

**Exercise 7.1 (one uniform is enough).** On the reward table ([Definition 2.2](course-rl-2026-lecture-2.html#definition-2-2)), the extra randomness of round $$t$$ is a single uniform $$U_t$$. This exercise shows that it is enough to run Thompson sampling.
{: #exercise-7-1}

(a) Let $$U$$ be uniform on $$[0, 1]$$, with binary digits $$U = \sum_{i \ge 1} D_i 2^{-i}$$. Show that $$D_1, D_2, \dots$$ are i.i.d. $$\mathrm{Ber}(\frac12)$$. Deduce that $$V_k = \sum_{i \ge 1} D_{(i-1)K + k}\, 2^{-i}$$, $$k = 1, \dots, K$$, are independent and uniform on $$[0, 1]$$.

(b) Let $$F$$ be a distribution function, and $$F^{-1}(v) = \inf\{x : F(x) \ge v\}$$ for $$v \in (0, 1)$$. Show that if $$V$$ is uniform on $$(0, 1)$$, then $$F^{-1}(V)$$ has distribution function $$F$$.

(c) Deduce that, for Bernoulli arms with the uniform prior, the sample $$\tilde\theta(t)$$ in step 1 of [Algorithm 7.5](course-rl-2026-lecture-7.html#algorithm-7-5) can be taken to be a measurable function of $$H_{t-1}$$ and $$U_t$$, as [Definition 2.2](course-rl-2026-lecture-2.html#definition-2-2) requires.

(d) For a general prior, the posterior need not make $$\theta_1, \dots, \theta_K$$ independent. Explain how to draw $$\tilde\theta(t)$$ from one uniform in that case. (*Hint:* draw $$\tilde\theta_1(t)$$ from its posterior law, then $$\tilde\theta_2(t)$$ from its conditional law given $$\theta_1 = \tilde\theta_1(t)$$, and so on. You may assume that these conditional laws are given by probability kernels.)

**Exercise 7.2 (Thompson sampling by hand).** Two Bernoulli arms, with the uniform prior.
{: #exercise-7-2}

(a) Let $$F_2$$ be the distribution function of arm 2's posterior. Show that Thompson sampling plays arm 1 with probability $$\mathbb E[F_2(\tilde\theta_1)]$$, where $$\tilde\theta_1$$ has arm 1's posterior law.

(b) In round 1 each arm is played with probability $$\frac12$$. Arm 1 is played and pays 1: show that arm 1 is played in round 2 with probability $$\frac23$$. Arm 2 is then played and pays 0: show that arm 1 is played in round 3 with probability $$\frac56$$. Arm 1 is then played and pays 0: show that arm 1 is played in round 4 with probability $$\frac{7}{10}$$.

(c) Arm 1 has paid in 6 of its 10 plays and arm 2 in 1 of its 2. Show that Thompson sampling plays arm 2 with probability $$\frac{5}{13}$$. (*Hint:* by [Lemma 7.7](course-rl-2026-lecture-7.html#lemma-7-7), $$\mathbb P(\mathrm{Beta}(2, 2) > x) = \mathbb P(\mathrm{Bin}(3, x) \le 1)$$; then use the moments of the Beta law.) Which arm does $$\mathrm{UCB}(1/n^2)$$ play, for $$n \ge 3$$ and $$\sigma = \frac12$$?

**Exercise 7.3 (the posterior mean is not enough).** Arm 1 is Bernoulli with mean $$m \in (\frac12, 1)$$, and arm 2 pays $$\frac12$$ deterministically, which the learner knows. The learner puts the uniform prior on arm 1's mean. *Posterior-greedy* plays an arm with the largest posterior mean, counting arm 2's as $$\frac12$$ and breaking ties in favour of arm 1.
{: #exercise-7-3}

(a) Show that if the first reward of arm 1 is 0, posterior-greedy never plays arm 1 again.

(b) Deduce that its regret is at least $$(1 - m)(m - \frac12)(n - 1)$$, which is linear in $$n$$.

(c) Thompson sampling plays arm 1 when its sample exceeds $$\frac12$$. With what probability does it play arm 1 in round 2 after a first reward 0? Why does this rescue it?

**Exercise 7.4 (the prior matters).**
{: #exercise-7-4}

(a) Suppose that Thompson sampling uses a prior that puts all its mass on a single vector of means $$\vartheta$$. Show that it plays an arm with the largest $$\vartheta_a$$ in every round, and give a two-armed Bernoulli environment in which its regret is linear in $$n$$.

(b) Show that with the uniform prior, every arm is played with positive probability in every round.

(c) Where does the proof of [Theorem 8.4](course-rl-2026-lecture-7.html#theorem-8-4) use that the prior is uniform?

**Exercise 7.5 (a Beta prior).** Bernoulli arms, and Thompson sampling with a prior that makes $$\theta_1, \dots, \theta_K$$ independent with law $$\mathrm{Beta}(\alpha, \beta)$$ each, for some $$\alpha, \beta > 0$$.
{: #exercise-7-5}

(a) Adapt the proof of [Lemma 7.3](course-rl-2026-lecture-7.html#lemma-7-3) to show that given $$H_t$$, the $$\theta_a$$ are independent with laws $$\mathrm{Beta}(\alpha + S_a, \beta + F_a)$$.

(b) The uniform prior is $$\alpha = \beta = 1$$. Show that the posterior mean of $$\theta_a$$ is $$(\alpha + S_a)/(\alpha + \beta + N)$$, where $$N = S_a + F_a$$, and that for $$N \ge 1$$ it differs from the empirical mean $$S_a/N$$ by at most $$(\alpha + \beta)/(\alpha + \beta + N)$$. In this sense the prior acts like $$\alpha$$ successes and $$\beta$$ failures seen before the game.

(c) For integers $$\alpha, \beta \ge 1$$, write $$\mathbb P(\tilde\theta_a(t) > y \mid H_{t-1})$$ as a binomial tail, as in [Lemma 7.7](course-rl-2026-lecture-7.html#lemma-7-7).

(d) Take $$\alpha = 1$$ and $$\beta = 100$$: a prior that believes every arm rarely pays. Arm 1 has paid in 9 of its 10 plays. What is its posterior, and its posterior mean? What does this suggest about Thompson sampling with this prior in an environment where $$m_1 = 0.9$$?

**Exercise 7.6 (Gaussian arms).** Arm $$a$$ has rewards $$N(\theta_a, \sigma^2)$$, with $$\sigma > 0$$ known, and the prior makes $$\theta_1, \dots, \theta_K$$ independent with law $$N(0, \tau^2)$$ each.
{: #exercise-7-6}

(a) Using [Remark 7.4](course-rl-2026-lecture-7.html#remark-7-4), show that given $$H_t$$, the $$\theta_a$$ are independent, and $$\theta_a$$ has law $$N(v_a \Sigma_a/\sigma^2, v_a)$$, where $$\Sigma_a$$ is the sum of arm $$a$$'s rewards in $$H_t$$ and $$1/v_a = 1/\tau^2 + N_a(t)/\sigma^2$$.

(b) Deduce that Thompson sampling plays an arm with the largest $$v_a\Sigma_a/\sigma^2 + \sqrt{v_a}\, Z_a$$, where $$Z_1, \dots, Z_K$$ are i.i.d. $$N(0, 1)$$ and independent of $$H_{t-1}$$, and $$\Sigma_a$$ and $$v_a$$ are computed from $$H_{t-1}$$. Show that as $$\tau \to \infty$$ this becomes $$\hat m_a(t-1) + \sigma Z_a/\sqrt{N_a(t-1)}$$ for arms with $$N_a(t-1) \ge 1$$. Compare with the index $$\hat m_a(t-1) + \sqrt{4\sigma^2\log n/N_a(t-1)}$$ of $$\mathrm{UCB}(1/n^2)$$.

(c) In the limit $$\tau \to \infty$$, with $$N = N_a(t-1) \ge 1$$ and $$y > \hat m_a(t-1)$$, show that $$\mathbb P(\tilde\theta_a(t) > y \mid H_{t-1}) \le \exp(-N(y - \hat m_a(t-1))^2/(2\sigma^2))$$. Compare the exponent with $$\mathrm{KL}(N(x, \sigma^2) \,\Vert\, N(y, \sigma^2)) = (y - x)^2/(2\sigma^2)$$ and with [Lemma 8.1](course-rl-2026-lecture-7.html#lemma-8-1).

**Exercise 7.7 (rewards in [0, 1]).** Let the rewards of arm $$a$$ take values in $$[0, 1]$$, with mean $$m_a$$. When arm $$a$$ pays $$X$$, toss a coin that shows 1 with probability $$X$$, independently of everything else, and give Thompson sampling ([Example 7.6](course-rl-2026-lecture-7.html#example-7-6)) the coin instead of $$X$$.
{: #exercise-7-7}

(a) Show that the coins of arm $$a$$ are i.i.d. $$\mathrm{Ber}(m_a)$$, and deduce from [Theorem 8.4](course-rl-2026-lecture-7.html#theorem-8-4) that $$\limsup_n \mathbb E[N_a(n)]/\log n \le 1/\mathrm{kl}(m_a, m^*)$$ when $$m^* < 1$$.

(b) Compare with [Theorem 6.4](course-rl-2026-lecture-6.html#theorem-6-4), using $$K_{\inf}(\mu_a, m^*) \ge \mathrm{kl}(m_a, m^*)$$ ([Exercise 5.1(e)](course-rl-2026-sheet-5.html#exercise-5-1)). For an arm that always pays $$0.5$$, and $$m^* = 0.6$$, compute both constants ([Exercise 5.2(a)](course-rl-2026-sheet-5.html#exercise-5-2)). When do the two bounds agree?

<nav class="notes-nav" aria-label="Course notes"><a href="course-rl-2026-sheet-6.html">← Exercise Sheet 6</a><a href="course-rl-2026-lecture-7.html">Lectures 7–8 notes</a><a href="course-rl-2026-results.html">Results so far</a><a href="course-rl-2026.html">Course page</a></nav>
