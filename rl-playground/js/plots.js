class PlotManager {

    constructor() {

        this.episodes = [];
        this.rewards = [];
        this.lengths = [];
        this.maxPoints = 200;

        this.initRewardPlot();
        this.initLengthPlot();

        events.on(
            "episode_end",
            data => {
                this.addEpisode(data);
            }
        );

        events.on(
            "plot_reset",
            () => {
                this.clear();
            }
        );
    }

    getRewardTrace() {

        return {
            type: "scatter",

            x: [...this.episodes],
            y: [...this.rewards],

            mode: "lines+markers",

            name: "Reward",

            line: {
                width: 2
            },

            marker: {
                size: 6
            },

            connectgaps: true,

            hovertemplate:
                "Episode %{x}<br>" +
                "Reward %{y:.2f}" +
                "<extra></extra>"
        };

    }

    getLengthTrace() {
    
        return {
            type: "scatter",
        
            x: [...this.episodes],
            y: [...this.lengths],
        
            mode: "lines+markers",
        
            name: "Length",
        
            line: {
                width: 2
            },
        
            marker: {
                size: 6
            },
        
            connectgaps: true,
        
            hovertemplate:
                "Episode %{x}<br>" +
                "Steps %{y}" +
                "<extra></extra>"
        };
    
    }

    getLayout(title, yTitle) {

        return {
            title: {
                text: title,
                font: {
                    color: "#f3f4f6",
                    size: 16
                }
            },

            margin: {
                l: 55,
                r: 20,
                t: 45,
                b: 45
            },

            paper_bgcolor: "#111827",
            plot_bgcolor: "#111827",

            font: {
                color: "#9ca3af"
            },

            xaxis: {
                title: "Episode",
                gridcolor: "#253044",
                zerolinecolor: "#374151",
                rangemode: "tozero"
            },

            yaxis: {
                title: yTitle,
                gridcolor: "#253044",
                zerolinecolor: "#374151"
            },

            showlegend: false,
            autosize: true
        };
    }

    getConfig() {

        return {
            responsive: true,
            displaylogo: false,
            displayModeBar: false
        };
    }

    initRewardPlot() {

        Plotly.newPlot(
            "reward-plot",
            [this.getRewardTrace()],
            this.getLayout(
                "Episode Reward",
                "Reward"
            ),
            this.getConfig()
        );
    }

    initLengthPlot() {

        Plotly.newPlot(
            "length-plot",
            [this.getLengthTrace()],
            this.getLayout(
                "Episode Length",
                "Steps"
            ),
            this.getConfig()
        );
    }

    addEpisode(data) {

        this.episodes.push(data.episode);
        this.rewards.push(data.reward);
        this.lengths.push(data.length);

        if (
            this.episodes.length >
            this.maxPoints
        ) {
            this.episodes.shift();
            this.rewards.shift();
            this.lengths.shift();
        }

        this.render();
    }

    render() {

        Plotly.react(
            "reward-plot",
            [this.getRewardTrace()],
            this.getLayout(
                "Episode Reward",
                "Reward"
            ),
            this.getConfig()
        );

        Plotly.react(
            "length-plot",
            [this.getLengthTrace()],
            this.getLayout(
                "Episode Length",
                "Steps"
            ),
            this.getConfig()
        );
    }

    clear() {

        this.episodes.length = 0;
        this.rewards.length = 0;
        this.lengths.length = 0;

        this.render();
    }

    resize() {

        const rewardPlot =
            document.getElementById(
                "reward-plot"
            );

        const lengthPlot =
            document.getElementById(
                "length-plot"
            );

        if (rewardPlot) {
            Plotly.Plots.resize(rewardPlot);
        }

        if (lengthPlot) {
            Plotly.Plots.resize(lengthPlot);
        }
    }
}
