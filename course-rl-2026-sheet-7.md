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

Notation as in the [Lectures 7 and 8 notes](course-rl-2026-lecture-7.html). Thompson sampling means [Algorithm 7.5](course-rl-2026-lecture-7.html#algorithm-7-5); for Bernoulli arms with the uniform prior, it is [Example 7.6](course-rl-2026-lecture-7.html#example-7-6). Click *Solution* under a part to reveal its solution.

**Exercise 7.1 (one uniform is enough).** On the reward table ([Definition 2.2](course-rl-2026-lecture-2.html#definition-2-2)), the extra randomness of round $$t$$ is a single uniform $$U_t$$. This exercise shows that it is enough to run Thompson sampling.
{: #exercise-7-1}

(a) Let $$U$$ be uniform on $$[0, 1]$$, with binary digits $$U = \sum_{i \ge 1} D_i 2^{-i}$$. Show that $$D_1, D_2, \dots$$ are i.i.d. $$\mathrm{Ber}(\frac12)$$. Deduce that $$V_k = \sum_{i \ge 1} D_{(i-1)K + k}\, 2^{-i}$$, $$k = 1, \dots, K$$, are independent and uniform on $$[0, 1]$$.

<details class="solution" markdown="1">
<summary>Solution</summary>

With $$c = \sum_{i \le n} b_i 2^{-i}$$, up to a null set $$\{D_1 = b_1, \dots, D_n = b_n\} = \{U \in [c, c + 2^{-n})\}$$, which has probability $$2^{-n}$$. So the $$D_i$$ are i.i.d. $$\mathrm{Ber}(\frac12)$$, and the $$K$$ subsequences, which use disjoint digits, are independent. If $$B_1, B_2, \dots$$ are i.i.d. $$\mathrm{Ber}(\frac12)$$, then $$\sum_i B_i 2^{-i}$$ lies in each dyadic interval of length $$2^{-n}$$ with probability $$2^{-n}$$. Dyadic intervals generate the Borel sets of $$[0, 1)$$, so it is uniform. Hence $$V_1, \dots, V_K$$ are independent and uniform.

</details>

(b) Let $$F$$ be a distribution function, and $$F^{-1}(v) = \inf\{x : F(x) \ge v\}$$ for $$v \in (0, 1)$$. Show that if $$V$$ is uniform on $$(0, 1)$$, then $$F^{-1}(V)$$ has distribution function $$F$$.

<details class="solution" markdown="1">
<summary>Solution</summary>

For $$v \in (0, 1)$$, since $$F$$ is nondecreasing and right-continuous, $$\{x : F(x) \ge v\} = [F^{-1}(v), \infty)$$. So $$F^{-1}(v) \le x$$ if and only if $$v \le F(x)$$, and $$\mathbb P(F^{-1}(V) \le x) = \mathbb P(V \le F(x)) = F(x)$$.

</details>

(c) Deduce that, for Bernoulli arms with the uniform prior, the sample $$\tilde\theta(t)$$ in step 1 of [Algorithm 7.5](course-rl-2026-lecture-7.html#algorithm-7-5) can be taken to be a measurable function of $$H_{t-1}$$ and $$U_t$$, as [Definition 2.2](course-rl-2026-lecture-2.html#definition-2-2) requires.

<details class="solution" markdown="1">
<summary>Solution</summary>

Let $$G_a$$ be the distribution function of $$\mathrm{Beta}(1 + S_a, 1 + F_a)$$, with $$S_a, F_a$$ counted in $$H_{t-1}$$. Get $$V_1, \dots, V_K$$ from $$U_t$$ by (a) and set $$\tilde\theta_a(t) = G_a^{-1}(V_a)$$, a measurable function of $$(H_{t-1}, U_t)$$. Since $$U_t$$ is independent of $$H_{t-1}$$, by (b) the $$\tilde\theta_a(t)$$ are, given $$H_{t-1}$$, independent with laws $$\mathrm{Beta}(1 + S_a, 1 + F_a)$$: by [Lemma 7.3](course-rl-2026-lecture-7.html#lemma-7-3), a sample from the posterior.

</details>

(d) In (c), the samples of all $$K$$ arms are functions of the same uniform $$U_t$$. Why does this not contradict their independence given $$H_{t-1}$$?

<details class="solution" markdown="1">
<summary>Solution</summary>

Independence is a property of the joint law, not of how the random variables are built: all random variables on a probability space are functions of the same sample point. A single uniform carries infinitely many independent fair bits, enough for any countable family of independent random variables.

</details>

**Exercise 7.2 (other priors, other arms).**
{: #exercise-7-2}

(a) Bernoulli arms, with a prior that makes $$\theta_1, \dots, \theta_K$$ independent with law $$\mathrm{Beta}(\alpha, \beta)$$ each, for some $$\alpha, \beta > 0$$. Adapt the proof of [Lemma 7.3](course-rl-2026-lecture-7.html#lemma-7-3) to show that given $$H_t$$, the $$\theta_a$$ are independent with laws $$\mathrm{Beta}(\alpha + S_a, \beta + F_a)$$. For integers $$\alpha, \beta \ge 1$$, write $$\mathbb P(\tilde\theta_a(t) > y \mid H_{t-1})$$ as a binomial tail, as in [Lemma 7.7](course-rl-2026-lecture-7.html#lemma-7-7).

<details class="solution" markdown="1">
<summary>Solution</summary>

The prior here is *conjugate*: the posterior is in the same family as the prior. As in the proof of [Lemma 7.3](course-rl-2026-lecture-7.html#lemma-7-3), the policy factors cancel, and the posterior density is proportional to the prior density times $$\prod_a \vartheta_a^{S_a}(1 - \vartheta_a)^{F_a}$$, that is, to $$\prod_a \vartheta_a^{\alpha + S_a - 1}(1 - \vartheta_a)^{\beta + F_a - 1}$$. For integers $$\alpha, \beta \ge 1$$, [Lemma 7.7](course-rl-2026-lecture-7.html#lemma-7-7) gives

$$
\mathbb P\big(\tilde\theta_a(t) > y \mid H_{t-1}\big) = \mathbb P\big(\mathrm{Bin}(\alpha + \beta + S_a + F_a - 1, y) \le \alpha + S_a - 1\big).
$$

</details>

(b) Arm $$a$$ has rewards $$N(\theta_a, \sigma^2)$$, with $$\sigma > 0$$ known, and the prior makes $$\theta_1, \dots, \theta_K$$ independent with law $$N(0, \tau^2)$$ each. Using [Remark 7.4](course-rl-2026-lecture-7.html#remark-7-4), show that given $$H_t$$, the $$\theta_a$$ are independent, and $$\theta_a$$ has law $$N(v_a \Sigma_a/\sigma^2, v_a)$$, where $$\Sigma_a$$ is the sum of arm $$a$$'s rewards in $$H_t$$ and $$1/v_a = 1/\tau^2 + N_a(t)/\sigma^2$$.

<details class="solution" markdown="1">
<summary>Solution</summary>

The law $$N(\vartheta, \sigma^2)$$ has density $$f(x \mid \vartheta) = (2\pi\sigma^2)^{-1/2} e^{-(x - \vartheta)^2/(2\sigma^2)}$$, and the prior has Lebesgue density $$(2\pi\tau^2)^{-K/2} \prod_a e^{-\vartheta_a^2/(2\tau^2)}$$; this prior is also conjugate. By [Remark 7.4](course-rl-2026-lecture-7.html#remark-7-4), the posterior has Lebesgue density $$c \prod_{a=1}^K g_a(\vartheta_a)$$, where $$c$$ does not depend on $$\vartheta$$ and

$$
g_a(\vartheta_a) = \exp\Big(-\frac{\vartheta_a^2}{2\tau^2} - \sum_{s \le t:\, A_s = a} \frac{(X_s - \vartheta_a)^2}{2\sigma^2}\Big).
$$

Expanding the squares, with $$N_a = N_a(t)$$ and $$1/v_a = 1/\tau^2 + N_a/\sigma^2$$, the exponent is

$$
\begin{aligned} -\frac{\vartheta_a^2}{2}\Big(\frac{1}{\tau^2} + \frac{N_a}{\sigma^2}\Big) + \frac{\vartheta_a\Sigma_a}{\sigma^2} - \sum_{s \le t:\, A_s = a}\frac{X_s^2}{2\sigma^2} &= -\frac{\vartheta_a^2}{2v_a} + \frac{\vartheta_a\Sigma_a}{\sigma^2} - \sum_{s \le t:\, A_s = a}\frac{X_s^2}{2\sigma^2} \\ &= -\frac{1}{2v_a}\Big(\vartheta_a - \frac{v_a\Sigma_a}{\sigma^2}\Big)^2 + \frac{v_a\Sigma_a^2}{2\sigma^4} - \sum_{s \le t:\, A_s = a}\frac{X_s^2}{2\sigma^2}. \end{aligned}
$$

The last two terms do not depend on $$\vartheta$$. So the posterior density is $$c' \prod_a \exp(-(\vartheta_a - v_a\Sigma_a/\sigma^2)^2/(2v_a))$$ with $$c'$$ not depending on $$\vartheta$$. It integrates to 1, so $$c' = \prod_a (2\pi v_a)^{-1/2}$$, and the density is the product of the densities of $$N(v_a\Sigma_a/\sigma^2, v_a)$$, $$a = 1, \dots, K$$.

</details>

(c) Deduce that as $$\tau \to \infty$$, Thompson sampling for the arms of (b) plays an arm with the largest $$\hat m_a(t-1) + \sigma Z_a/\sqrt{N_a(t-1)}$$, where $$Z_1, \dots, Z_K$$ are i.i.d. $$N(0, 1)$$ and independent of $$H_{t-1}$$ (for arms with $$N_a(t-1) \ge 1$$). Compare with the index $$\hat m_a(t-1) + \sqrt{4\sigma^2\log n/N_a(t-1)}$$ of $$\mathrm{UCB}(1/n^2)$$.

<details class="solution" markdown="1">
<summary>Solution</summary>

By (b), $$\tilde\theta_a(t) = v_a\Sigma_a/\sigma^2 + \sqrt{v_a}\, Z_a$$, and Thompson sampling plays the largest, since $$N(\tilde\theta_a(t), \sigma^2)$$ has mean $$\tilde\theta_a(t)$$. As $$\tau \to \infty$$, $$v_a \to \sigma^2/N_a(t-1)$$ and $$v_a\Sigma_a/\sigma^2 \to \hat m_a(t-1)$$. Both indices are $$\hat m_a(t-1)$$ plus a term of order $$\sigma/\sqrt{N_a(t-1)}$$. [UCB](course-rl-2026-lecture-2.html#algorithm-2-5)'s is deterministic, positive and grows like $$\sqrt{\log n}$$; Thompson sampling's is random with mean zero, and needs no horizon.

</details>

**Exercise 7.3 (rewards in [0, 1]).** Let the rewards of arm $$a$$ take values in $$[0, 1]$$, with mean $$m_a$$. When arm $$a$$ pays $$X$$, toss a coin that shows 1 with probability $$X$$, independently of everything else, and give Thompson sampling ([Example 7.6](course-rl-2026-lecture-7.html#example-7-6)) the coin instead of $$X$$.
{: #exercise-7-3}

(a) Show that the coins of arm $$a$$ are i.i.d. $$\mathrm{Ber}(m_a)$$, and deduce from [Theorem 8.4](course-rl-2026-lecture-7.html#theorem-8-4) that $$\limsup_n \mathbb E[N_a(n)]/\log n \le 1/\mathrm{kl}(m_a, m^*)$$ when $$m^* < 1$$.

<details class="solution" markdown="1">
<summary>Solution</summary>

Let $$C_{a,s} = \mathbf 1\{W_{a,s} < Y_{a,s}\}$$, with $$(W_{a,s})$$ i.i.d. uniform and independent of everything else. The coins are independent, and $$\mathbb P(C_{a,s} = 1) = \mathbb E[Y_{a,s}] = m_a$$. So Thompson sampling runs on a reward table for $$(\mathrm{Ber}(m_1), \dots, \mathrm{Ber}(m_K))$$, which has the same means, and [Theorem 8.4](course-rl-2026-lecture-7.html#theorem-8-4) applies.

</details>

(b) Compare with [Theorem 6.4](course-rl-2026-lecture-6.html#theorem-6-4), using $$K_{\inf}(\mu_a, m^*) \ge \mathrm{kl}(m_a, m^*)$$ ([Exercise 5.1(e)](course-rl-2026-sheet-5.html#exercise-5-1)). For an arm that always pays $$0.5$$, and $$m^* = 0.6$$, compute both constants. (*Hint:* compute $$K_{\inf}$$ with the betting formula of [Lemma 5.4](course-rl-2026-lecture-5.html#lemma-5-4), $$K_{\inf}(\mu, m) = \max_{\lambda \in [0, 1/(1-m)]} \mathbb E_\mu[\log(1 + \lambda(m - X))]$$.) When do the two bounds agree?

<details class="solution" markdown="1">
<summary>Solution</summary>

[Theorem 6.4](course-rl-2026-lecture-6.html#theorem-6-4) gives $$1/K_{\inf}(\mu_a, m^*)$$, which is optimal for rewards in $$[0, 1]$$, and $$K_{\inf}(\mu_a, m^*) \ge \mathrm{kl}(m_a, m^*)$$, so the bound of (a) is never better. For the arm that always pays $$0.5$$ and $$m^* = 0.6$$, the betting formula gives $$K_{\inf} = \max_{\lambda \in [0, 2.5]} \log(1 + 0.1\lambda)$$. This is increasing in $$\lambda$$, so the maximum is at $$\lambda = 2.5$$: $$K_{\inf} = \log\frac54 \approx 0.223$$. (Directly: the closest law with mean $$0.6$$ is $$0.8\,\delta_{0.5} + 0.2\,\delta_1$$, at relative entropy $$\log\frac{1}{0.8}$$.) Meanwhile $$\mathrm{kl}(0.5, 0.6) = \frac12\log\frac56 + \frac12\log\frac54 = \frac12\log\frac{25}{24} \approx 0.0204$$, so the constants are about $$4.5$$ and $$49$$. The bounds agree when $$K_{\inf}(\mu_a, m^*) = \mathrm{kl}(m_a, m^*)$$. This holds for Bernoulli arms: $$\mathrm{Ber}(m^*)$$ is a law on $$[0, 1]$$ with mean $$m^*$$, so $$K_{\inf}(\mathrm{Ber}(m_a), m^*) \le \mathrm{KL}(\mathrm{Ber}(m_a) \,\Vert\, \mathrm{Ber}(m^*)) = \mathrm{kl}(m_a, m^*)$$, and the reverse inequality is [Exercise 5.1(e)](course-rl-2026-sheet-5.html#exercise-5-1).

</details>

<nav class="notes-nav" aria-label="Course notes"><a href="course-rl-2026-sheet-6.html">← Exercise Sheet 6</a><a href="course-rl-2026-lecture-7.html">Lectures 7–8 notes</a><a href="course-rl-2026-results.html">Results so far</a><a href="course-rl-2026.html">Course page</a></nav>
