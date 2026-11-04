<script setup>
import { currentUser } from '../composables/auth'
</script>

<template>
  <div id="dashboard" class="container-fluid">
    <section id="header">
      <div>
        <p id="title-one">YOUR ADVENTURE LOG</p>
        <h1>Hey {{ currentUser?.display_name }}, ready to roam?</h1>
        <p>A little curiosity goes a long way. Let's put it on the map.</p>
      </div>
      <span id="date">TUESDAY, OCT 27</span>
    </section>

    <section id="hero">
      <p>YOUR DAILY DOSE OF DISCOVERY</p>
      <h2>Big world.</h2>
      <h2>Bigger brain energy.</h2>
      <p>One quiz. A world of possibilities.</p>
      <button class="btn-solid theme-primary" @click="$router.push('/quiz/setup')">Play a quiz</button>
    </section>

    <section id="stats">
      <div class="stat-card">
        <p>Countries discovered</p>
        <h2>73 / 195</h2>
        <p>122 more to meet</p>
      </div>
      <div class="stat-card">
        <p>All-time accuracy</p>
        <h2>82%</h2>
        <p>Looking sharp, explorer</p>
      </div>
      <div class="stat-card">
        <p>Quizzes completed</p>
        <h2>24</h2>
        <p>Every round is a step forward</p>
      </div>
    </section>

    <section id="history">
      <div class="history-header">
        <h2>Your recent expeditions</h2>
        <span>Latest 3 of 24</span>
      </div>
      <table>
        <thead>
          <tr>
            <th>WHEN</th>
            <th>QUIZ SETUP</th>
            <th>SCORE</th>
            <th>ACTION</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Yesterday - 4:32 PM</td>
            <td>Medium - All regions</td>
            <td>9 / 10</td>
            <td><button class="btn-solid">Replay</button></td>
          </tr>
          <tr>
            <td>Oct 25 - 7:15 PM</td>
            <td>Medium - Europe</td>
            <td>7 / 10</td>
            <td><button class="btn-solid">Replay</button></td>
          </tr>
          <tr>
            <td>Oct 24 - 1:06 PM</td>
            <td>Easy - Asia, Europe</td>
            <td>10 / 10</td>
            <td><button class="btn-solid">Replay</button></td>
          </tr>
        </tbody>
      </table>
    </section>
  </div>
</template>

<style scoped>
#dashboard {
  background-color: #f0ebfc;
}

.container-fluid {
  margin: 0 auto;
}

#header {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  margin-bottom: 40px;
}

#title-one {
  font-size: 12px;
  font-weight: 700;
  color: #6c44e4;
  margin-bottom: 8px;
  text-transform: uppercase;
  letter-spacing: 1px;
}

#header h1 {
  font-weight: 700;
  font-size: 3rem;
  color: #1a1a1a;
  margin: 0 0 8px 0;
}

#header p {
  color: #555;
  font-size: 1.1rem;
  margin: 0;
}

#date {
  background-color: #ffffff;
  border-radius: 20px;
  font-weight: 700;
  padding: 8px 16px;
  font-size: 0.85rem;
  color: #1a1a1a;
}

#hero {
  padding: 40px;
  margin-bottom: 20px;
  border: 2px solid #1a1a1a;
  background-color: #e3d9f9;
  border-radius: 16px;
}

#hero p:first-child {
  font-size: 10px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 1px;
  margin-bottom: 12px;
}

#hero h2 {
  font-size: 2.8rem;
  font-weight: 700;
  color: #1a1a1a;
  margin: 0 0 12px 0;
  line-height: 1.1;
}

#hero p:nth-child(3) {
  font-size: 1.1rem;
  color: #333;
  margin-bottom: 24px;
}

.btn-solid {
  background-color: #6c44e4;
  color: #ffffff;
  font-weight: 700;
  font-size: 1rem;
  padding: 12px 24px;
  border: 2px solid #1a1a1a;
  border-radius: 12px;
  box-shadow: 0 4px 0 #1a1a1a;
  cursor: pointer;
  transition: transform 0.1s, box-shadow 0.1s;
}

.btn-solid:active {
  transform: translateY(4px);
  box-shadow: 0 0 0 #1a1a1a;
}

#stats {
  display: flex;
  gap: 20px;
  margin-bottom: 20px;
}

.stat-card {
  padding: 24px;
  border: 2px solid #1a1a1a;
  border-radius: 16px;
  background-color: #ffffff;
  flex: 1;
}

.stat-card p:first-child {
  font-size: 0.9rem;
  font-weight: 600;
  color: #555;
  margin: 0 0 16px 0;
}

.stat-card h2 {
  font-size: 2.5rem;
  font-weight: 700;
  color: #1a1a1a;
  margin: 0 0 8px 0;
}

.stat-card p:last-child {
  font-size: 0.85rem;
  color: #777;
  margin: 0;
}

#history {
  padding: 24px;
  border: 2px solid #1a1a1a;
  border-radius: 16px;
  background-color: #ffffff;
}

.history-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.history-header h2 {
  font-size: 1.5rem;
  font-weight: 700;
  margin: 0;
}

.history-header span {
  font-size: 0.9rem;
  color: #777;
}

table {
  width: 100%;
  border-collapse: collapse;
  text-align: left;
}

th {
  font-size: 0.75rem;
  font-weight: 700;
  color: #777;
  text-transform: uppercase;
  padding-bottom: 12px;
  border-bottom: 1px solid #eaeaea;
}

td {
  padding: 16px 0;
  font-size: 0.95rem;
  font-weight: 500;
  border-bottom: 1px solid #eaeaea;
  color: #333;
}

tr:last-child td {
  border-bottom: none;
}
</style>
