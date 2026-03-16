class F1Leaderboard {
    constructor() {
        this.drivers = [...f1Drivers2025];
        this.teams = [...f1Teams];
        this.currentSort = 'points';
        this.currentTeamFilter = 'all';
        this.init();
    }

    init() {
        this.populateTeamFilter();
        this.populateDriverSelects();
        this.setupEventListeners();
        this.renderLeaderboard();
        this.renderPodium();
    }

    populateTeamFilter() {
        const teamFilter = document.getElementById('team-filter');
        this.teams.forEach(team => {
            const option = document.createElement('option');
            option.value = team.id;
            option.textContent = team.name;
            teamFilter.appendChild(option);
        });
    }

    populateDriverSelects() {
        const driver1Select = document.getElementById('driver1-select');
        const driver2Select = document.getElementById('driver2-select');
        const trendDriverSelect = document.getElementById('trend-driver-select');

        this.drivers.forEach(driver => {
            [driver1Select, driver2Select, trendDriverSelect].forEach(select => {
                const option = document.createElement('option');
                option.value = driver.id;
                option.textContent = `${driver.name} (${this.getTeamName(driver.team)})`;
                select.appendChild(option);
            });
        });
    }

    getTeamName(teamId) {
        const team = this.teams.find(t => t.id === teamId);
        return team ? team.shortName : teamId;
    }

    getTeamColor(teamId) {
        const team = this.teams.find(t => t.id === teamId);
        return team ? team.color : '#38383f';
    }

    setupEventListeners() {
        document.getElementById('sort-select').addEventListener('change', (e) => {
            this.currentSort = e.target.value;
            this.renderLeaderboard();
            this.renderPodium();
        });

        document.getElementById('team-filter').addEventListener('change', (e) => {
            this.currentTeamFilter = e.target.value;
            this.renderLeaderboard();
            this.renderPodium();
        });

        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                
                const tab = e.target.dataset.tab;
                document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
                document.getElementById(`${tab}-section`).classList.add('active');
            });
        });

        document.getElementById('driver1-select').addEventListener('change', () => this.updateComparison());
        document.getElementById('driver2-select').addEventListener('change', () => this.updateComparison());
        document.getElementById('trend-driver-select').addEventListener('change', () => this.updateTrends());

        document.querySelector('.close-modal').addEventListener('click', () => {
            document.getElementById('driver-modal').classList.remove('active');
        });

        document.getElementById('driver-modal').addEventListener('click', (e) => {
            if (e.target.id === 'driver-modal') {
                document.getElementById('driver-modal').classList.remove('active');
            }
        });
    }

    getFilteredAndSortedDrivers() {
        let drivers = [...this.drivers];

        if (this.currentTeamFilter !== 'all') {
            drivers = drivers.filter(d => d.team === this.currentTeamFilter);
        }

        drivers.sort((a, b) => {
            switch (this.currentSort) {
                case 'points':
                    return b.points - a.points;
                case 'wins':
                    return b.wins - a.wins;
                case 'podiums':
                    return b.podiums - a.podiums;
                case 'finishing-rate':
                    return b.finishingRate - a.finishingRate;
                default:
                    return b.points - a.points;
            }
        });

        return drivers;
    }

    renderPodium() {
        const drivers = this.getFilteredAndSortedDrivers();
        const podiumPositions = ['first', 'second', 'third'];
        
        podiumPositions.forEach((position, index) => {
            if (drivers[index]) {
                const driver = drivers[index];
                const podiumCard = document.querySelector(`.podium-position.${position} .podium-card`);
                const avatarEl = podiumCard.querySelector('.podium-avatar');
                
                this.setAvatarWithFallback(avatarEl, driver.avatar, driver.name, driver.team);
                podiumCard.querySelector('.podium-name').textContent = driver.name;
                podiumCard.querySelector('.podium-team').textContent = this.getTeamName(driver.team);
                podiumCard.querySelector('.stat-value').textContent = driver.points;
                
                podiumCard.onclick = () => this.showDriverDetails(driver);
            }
        });
    }

    setAvatarWithFallback(element, imageUrl, driverName, teamId) {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        
        img.onload = () => {
            element.style.backgroundImage = `url(${imageUrl})`;
            element.textContent = '';
        };
        
        img.onerror = () => {
            const fallbackUrl = `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(driverName)}&backgroundColor=${this.getTeamColor(teamId).replace('#', '')}&textColor=ffffff`;
            element.style.backgroundImage = `url(${fallbackUrl})`;
            element.textContent = '';
        };
        
        img.src = imageUrl;
    }

    renderLeaderboard() {
        const drivers = this.getFilteredAndSortedDrivers();
        const driversList = document.getElementById('drivers-list');
        driversList.innerHTML = '';

        drivers.forEach((driver, index) => {
            if (index >= 3) {
                const card = this.createDriverCard(driver, index + 1);
                driversList.appendChild(card);
            }
        });
    }

    createDriverCard(driver, rank) {
        const card = document.createElement('div');
        card.className = 'driver-card';
        card.style.animationDelay = `${(rank - 3) * 0.1}s`;

        const teamColor = this.getTeamColor(driver.team);

        card.innerHTML = `
            <div class="driver-header">
                <div class="driver-avatar" style="border-color: ${teamColor}"></div>
                <div class="driver-info">
                    <h3 class="driver-name">${driver.name}</h3>
                    <p class="driver-team" style="color: ${teamColor}">${this.getTeamName(driver.team)}</p>
                </div>
                <div class="driver-number">${driver.number}</div>
            </div>
            <div class="driver-stats">
                <div class="driver-stat">
                    <span class="stat-value">${driver.points}</span>
                    <span class="stat-label">积分</span>
                </div>
                <div class="driver-stat">
                    <span class="stat-value">${driver.wins}</span>
                    <span class="stat-label">胜场</span>
                </div>
                <div class="driver-stat">
                    <span class="stat-value">${driver.podiums}</span>
                    <span class="stat-label">领奖台</span>
                </div>
                <div class="driver-stat">
                    <span class="stat-value">${driver.finishingRate}%</span>
                    <span class="stat-label">完赛率</span>
                </div>
            </div>
        `;

        const avatarEl = card.querySelector('.driver-avatar');
        this.setAvatarWithFallback(avatarEl, driver.avatar, driver.name, driver.team);

        card.addEventListener('click', () => this.showDriverDetails(driver));

        return card;
    }

    showDriverDetails(driver) {
        const modal = document.getElementById('driver-modal');
        const details = document.getElementById('driver-details');
        const teamColor = this.getTeamColor(driver.team);

        details.innerHTML = `
            <div style="text-align: center; margin-bottom: 30px;">
                <div id="modal-avatar" style="width: 150px; height: 150px; border-radius: 50%; margin: 0 auto 20px; background-size: cover; background-position: center; border: 4px solid ${teamColor};"></div>
                <h2 style="font-size: 2rem; margin-bottom: 10px; color: #ffffff;">${driver.name}</h2>
                <p style="color: ${teamColor}; font-size: 1.1rem; text-transform: uppercase; margin-bottom: 5px;">${this.getTeamName(driver.team)}</p>
                <p style="color: #94949a;">车号: ${driver.number} | ${driver.country} | ${driver.age}岁</p>
            </div>

            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 15px; margin-bottom: 30px;">
                <div style="background: #15151e; padding: 20px; border-radius: 10px; text-align: center; border: 1px solid #38383f;">
                    <div style="font-size: 2rem; font-weight: 700; color: #e10600; margin-bottom: 5px;">${driver.points}</div>
                    <div style="color: #94949a; font-size: 0.8rem; text-transform: uppercase;">积分</div>
                </div>
                <div style="background: #15151e; padding: 20px; border-radius: 10px; text-align: center; border: 1px solid #38383f;">
                    <div style="font-size: 2rem; font-weight: 700; color: #ffffff; margin-bottom: 5px;">${driver.wins}</div>
                    <div style="color: #94949a; font-size: 0.8rem; text-transform: uppercase;">胜场</div>
                </div>
                <div style="background: #15151e; padding: 20px; border-radius: 10px; text-align: center; border: 1px solid #38383f;">
                    <div style="font-size: 2rem; font-weight: 700; color: #ffffff; margin-bottom: 5px;">${driver.podiums}</div>
                    <div style="color: #94949a; font-size: 0.8rem; text-transform: uppercase;">领奖台</div>
                </div>
                <div style="background: #15151e; padding: 20px; border-radius: 10px; text-align: center; border: 1px solid #38383f;">
                    <div style="font-size: 2rem; font-weight: 700; color: #ffffff; margin-bottom: 5px;">${driver.poles}</div>
                    <div style="color: #94949a; font-size: 0.8rem; text-transform: uppercase;">杆位</div>
                </div>
                <div style="background: #15151e; padding: 20px; border-radius: 10px; text-align: center; border: 1px solid #38383f;">
                    <div style="font-size: 2rem; font-weight: 700; color: #ffffff; margin-bottom: 5px;">${driver.fastestLaps}</div>
                    <div style="color: #94949a; font-size: 0.8rem; text-transform: uppercase;">最快圈速</div>
                </div>
                <div style="background: #15151e; padding: 20px; border-radius: 10px; text-align: center; border: 1px solid #38383f;">
                    <div style="font-size: 2rem; font-weight: 700; color: #ffffff; margin-bottom: 5px;">${driver.finishingRate}%</div>
                    <div style="color: #94949a; font-size: 0.8rem; text-transform: uppercase;">完赛率</div>
                </div>
            </div>

            <div style="background: #15151e; padding: 20px; border-radius: 10px; margin-bottom: 20px; border: 1px solid #38383f;">
                <h3 style="margin-bottom: 15px; color: #ffffff;">赛季表现</h3>
                <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 15px;">
                    <div>
                        <span style="color: #94949a;">平均名次:</span>
                        <span style="color: #ffffff; font-weight: 700; float: right;">${driver.avgPosition.toFixed(1)}</span>
                    </div>
                    <div>
                        <span style="color: #94949a;">世界冠军:</span>
                        <span style="color: #ffffff; font-weight: 700; float: right;">${driver.championships}</span>
                    </div>
                </div>
            </div>

            <div style="background: #15151e; padding: 20px; border-radius: 10px; border: 1px solid #38383f;">
                <h3 style="margin-bottom: 15px; color: #ffffff;">赛季积分趋势</h3>
                <canvas id="driver-trend-chart" style="height: 200px;"></canvas>
            </div>
        `;

        modal.classList.add('active');
        
        const avatarEl = document.getElementById('modal-avatar');
        this.setAvatarWithFallback(avatarEl, driver.avatar, driver.name, driver.team);
        
        this.renderDriverTrendChart(driver);
    }

    renderDriverTrendChart(driver) {
        const canvas = document.getElementById('driver-trend-chart');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        const trendData = driver.seasonTrend;
        
        canvas.width = canvas.offsetWidth;
        canvas.height = 200;

        const padding = 40;
        const chartWidth = canvas.width - padding * 2;
        const chartHeight = canvas.height - padding * 2;
        
        const maxValue = Math.max(...trendData);
        const minValue = 0;
        
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        ctx.strokeStyle = '#38383f';
        ctx.lineWidth = 1;
        
        for (let i = 0; i <= 5; i++) {
            const y = padding + (chartHeight / 5) * i;
            ctx.beginPath();
            ctx.moveTo(padding, y);
            ctx.lineTo(canvas.width - padding, y);
            ctx.stroke();
            
            const value = Math.round(maxValue - (maxValue / 5) * i);
            ctx.fillStyle = '#94949a';
            ctx.font = '10px Arial';
            ctx.textAlign = 'right';
            ctx.fillText(value, padding - 5, y + 3);
        }
        
        ctx.strokeStyle = '#e10600';
        ctx.lineWidth = 2;
        ctx.beginPath();
        
        trendData.forEach((value, index) => {
            const x = padding + (chartWidth / (trendData.length - 1)) * index;
            const y = padding + chartHeight - (value / maxValue) * chartHeight;
            
            if (index === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        });
        
        ctx.stroke();
        
        trendData.forEach((value, index) => {
            const x = padding + (chartWidth / (trendData.length - 1)) * index;
            const y = padding + chartHeight - (value / maxValue) * chartHeight;
            
            ctx.fillStyle = '#e10600';
            ctx.beginPath();
            ctx.arc(x, y, 3, 0, Math.PI * 2);
            ctx.fill();
        });
    }

    updateComparison() {
        const driver1Id = parseInt(document.getElementById('driver1-select').value);
        const driver2Id = parseInt(document.getElementById('driver2-select').value);
        const resultsContainer = document.getElementById('comparison-results');

        if (!driver1Id || !driver2Id) {
            resultsContainer.innerHTML = '<p class="placeholder-text">请选择两名车手开始对比</p>';
            return;
        }

        const driver1 = this.drivers.find(d => d.id === driver1Id);
        const driver2 = this.drivers.find(d => d.id === driver2Id);

        if (!driver1 || !driver2) return;

        const stats = [
            { key: 'points', label: '积分' },
            { key: 'wins', label: '胜场' },
            { key: 'podiums', label: '领奖台' },
            { key: 'poles', label: '杆位' },
            { key: 'fastestLaps', label: '最快圈速' },
            { key: 'finishingRate', label: '完赛率 (%)' },
            { key: 'avgPosition', label: '平均名次' }
        ];

        let html = `
            <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 20px; margin-bottom: 30px;">
                <div style="text-align: center;">
                    <div id="comparison-avatar-1" style="width: 100px; height: 100px; border-radius: 50%; margin: 0 auto 10px; background-size: cover; background-position: center; border: 3px solid ${this.getTeamColor(driver1.team)};"></div>
                    <h3 style="color: #ffffff; margin-bottom: 5px;">${driver1.name}</h3>
                    <p style="color: ${this.getTeamColor(driver1.team)}; font-size: 0.9rem;">${this.getTeamName(driver1.team)}</p>
                </div>
                <div style="display: flex; align-items: center; justify-content: center;">
                    <div style="background: #e10600; color: #ffffff; padding: 15px 25px; border-radius: 50%; font-weight: 900; font-size: 1.5rem;">VS</div>
                </div>
                <div style="text-align: center;">
                    <div id="comparison-avatar-2" style="width: 100px; height: 100px; border-radius: 50%; margin: 0 auto 10px; background-size: cover; background-position: center; border: 3px solid ${this.getTeamColor(driver2.team)};"></div>
                    <h3 style="color: #ffffff; margin-bottom: 5px;">${driver2.name}</h3>
                    <p style="color: ${this.getTeamColor(driver2.team)}; font-size: 0.9rem;">${this.getTeamName(driver2.team)}</p>
                </div>
            </div>

            <div style="background: #15151e; border-radius: 10px; padding: 20px; border: 1px solid #38383f;">
        `;

        stats.forEach(stat => {
            const value1 = driver1[stat.key];
            const value2 = driver2[stat.key];
            const winner = value1 > value2 ? 1 : (value2 > value1 ? 2 : 0);
            
            const value1Class = winner === 1 ? 'color: #e10600; font-weight: 700;' : 'color: #ffffff;';
            const value2Class = winner === 2 ? 'color: #e10600; font-weight: 700;' : 'color: #ffffff;';

            html += `
                <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 15px; padding: 15px 0; border-bottom: 1px solid #38383f;">
                    <div style="text-align: right;">
                        <span style="${value1Class}">${typeof value1 === 'number' && stat.key !== 'avgPosition' ? value1 : value1.toFixed(1)}</span>
                    </div>
                    <div style="text-align: center; color: #94949a; font-size: 0.9rem;">${stat.label}</div>
                    <div style="text-align: left;">
                        <span style="${value2Class}">${typeof value2 === 'number' && stat.key !== 'avgPosition' ? value2 : value2.toFixed(1)}</span>
                    </div>
                </div>
            `;
        });

        html += '</div>';
        resultsContainer.innerHTML = html;
        
        setTimeout(() => {
            const avatar1El = document.getElementById('comparison-avatar-1');
            const avatar2El = document.getElementById('comparison-avatar-2');
            if (avatar1El) {
                this.setAvatarWithFallback(avatar1El, driver1.avatar, driver1.name, driver1.team);
            }
            if (avatar2El) {
                this.setAvatarWithFallback(avatar2El, driver2.avatar, driver2.name, driver2.team);
            }
        }, 0);
    }

    updateTrends() {
        const driverId = parseInt(document.getElementById('trend-driver-select').value);
        const canvas = document.getElementById('trends-canvas');
        
        if (!driverId) {
            const ctx = canvas.getContext('2d');
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.fillStyle = '#94949a';
            ctx.font = '16px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('请选择车手查看趋势', canvas.width / 2, canvas.height / 2);
            return;
        }

        const driver = this.drivers.find(d => d.id === driverId);
        if (!driver) return;

        this.renderTrendsChart(driver);
    }

    renderTrendsChart(driver) {
        const canvas = document.getElementById('trends-canvas');
        const ctx = canvas.getContext('2d');
        const trendData = driver.seasonTrend;
        
        canvas.width = canvas.offsetWidth;
        canvas.height = canvas.offsetHeight;

        const padding = 60;
        const chartWidth = canvas.width - padding * 2;
        const chartHeight = canvas.height - padding * 2;
        
        const maxValue = Math.max(...trendData);
        const minValue = 0;
        
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        ctx.strokeStyle = '#38383f';
        ctx.lineWidth = 1;
        ctx.font = '12px Arial';
        
        for (let i = 0; i <= 5; i++) {
            const y = padding + (chartHeight / 5) * i;
            ctx.beginPath();
            ctx.moveTo(padding, y);
            ctx.lineTo(canvas.width - padding, y);
            ctx.stroke();
            
            const value = Math.round(maxValue - (maxValue / 5) * i);
            ctx.fillStyle = '#94949a';
            ctx.textAlign = 'right';
            ctx.fillText(value, padding - 10, y + 4);
        }
        
        ctx.strokeStyle = '#e10600';
        ctx.lineWidth = 3;
        ctx.beginPath();
        
        const points = [];
        trendData.forEach((value, index) => {
            const x = padding + (chartWidth / (trendData.length - 1)) * index;
            const y = padding + chartHeight - (value / maxValue) * chartHeight;
            points.push({ x, y });
            
            if (index === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        });
        
        ctx.stroke();
        
        points.forEach((point, index) => {
            ctx.fillStyle = '#e10600';
            ctx.beginPath();
            ctx.arc(point.x, point.y, 5, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(point.x, point.y, 2, 0, Math.PI * 2);
            ctx.fill();
        });

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 14px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(`${driver.name} - 赛季积分趋势`, canvas.width / 2, 25);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new F1Leaderboard();
});