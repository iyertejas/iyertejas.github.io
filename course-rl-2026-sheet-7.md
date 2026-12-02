---
layout: default
title: "Exercise Sheet 7"
description: "Exercise Sheet 7 for Advanced Probabilistic Methods Related to Reinforcement Learning (TU Berlin, Winter 2026/27): Thompson sampling from one uniform, with a Beta prior, for Gaussian arms, and for rewards in [0, 1]."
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

(d) In (c), the samples of all $$K$$ arms are functions of the same uniform $$U_t$$. Why does this not contradict their independence given $$H_{t-1}$$?

**Exercise 7.2 (other priors, other arms).**
{: #exercise-7-2}

(a) Bernoulli arms, with a prior that makes $$\theta_1, \dots, \theta_K$$ independent with law $$\mathrm{Beta}(\alpha, \beta)$$ each, for some $$\alpha, \beta > 0$$. Adapt the proof of [Lemma 7.3](course-rl-2026-lecture-7.html#lemma-7-3) to show that given $$H_t$$, the $$\theta_a$$ are independent with laws $$\mathrm{Beta}(\alpha + S_a, \beta + F_a)$$. For integers $$\alpha, \beta \ge 1$$, write $$\mathbb P(\tilde\theta_a(t) > y \mid H_{t-1})$$ as a binomial tail, as in [Lemma 7.7](course-rl-2026-lecture-7.html#lemma-7-7).

(b) Arm $$a$$ has rewards $$N(\theta_a, \sigma^2)$$, with $$\sigma > 0$$ known, and the prior makes $$\theta_1, \dots, \theta_K$$ independent with law $$N(0, \tau^2)$$ each. Using [Remark 7.4](course-rl-2026-lecture-7.html#remark-7-4), show that given $$H_t$$, the $$\theta_a$$ are independent, and $$\theta_a$$ has law $$N(v_a \Sigma_a/\sigma^2, v_a)$$, where $$\Sigma_a$$ is the sum of arm $$a$$'s rewards in $$H_t$$ and $$1/v_a = 1/\tau^2 + N_a(t)/\sigma^2$$.

(c) Deduce that as $$\tau \to \infty$$, Thompson sampling for the arms of (b) plays an arm with the largest $$\hat m_a(t-1) + \sigma Z_a/\sqrt{N_a(t-1)}$$, where $$Z_1, \dots, Z_K$$ are i.i.d. $$N(0, 1)$$ and independent of $$H_{t-1}$$ (for arms with $$N_a(t-1) \ge 1$$). Compare with the index $$\hat m_a(t-1) + \sqrt{4\sigma^2\log n/N_a(t-1)}$$ of $$\mathrm{UCB}(1/n^2)$$.

**Exercise 7.3 (rewards in [0, 1]).** Let the rewards of arm $$a$$ take values in $$[0, 1]$$, with mean $$m_a$$. When arm $$a$$ pays $$X$$, toss a coin that shows 1 with probability $$X$$, independently of everything else, and give Thompson sampling ([Example 7.6](course-rl-2026-lecture-7.html#example-7-6)) the coin instead of $$X$$.
{: #exercise-7-3}

(a) Show that the coins of arm $$a$$ are i.i.d. $$\mathrm{Ber}(m_a)$$, and deduce from [Theorem 8.4](course-rl-2026-lecture-7.html#theorem-8-4) that $$\limsup_n \mathbb E[N_a(n)]/\log n \le 1/\mathrm{kl}(m_a, m^*)$$ when $$m^* < 1$$.

(b) Compare with [Theorem 6.4](course-rl-2026-lecture-6.html#theorem-6-4), using $$K_{\inf}(\mu_a, m^*) \ge \mathrm{kl}(m_a, m^*)$$ ([Exercise 5.1(e)](course-rl-2026-sheet-5.html#exercise-5-1)). For an arm that always pays $$0.5$$, and $$m^* = 0.6$$, compute both constants ([Exercise 5.2(a)](course-rl-2026-sheet-5.html#exercise-5-2)). When do the two bounds agree?

<nav class="notes-nav" aria-label="Course notes"><a href="course-rl-2026-sheet-6.html">← Exercise Sheet 6</a><a href="course-rl-2026-lecture-7.html">Lectures 7–8 notes</a><a href="course-rl-2026-results.html">Results so far</a><a href="course-rl-2026.html">Course page</a></nav>
