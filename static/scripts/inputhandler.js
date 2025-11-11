// city = name of the city
// data_label = label that goes with the data
// xaxis_data = number of days
// chart_data = the actual values to plot (temperature, precipitation, snow)
function draw_chart(city, data_label, xaxis_data, chart_data) {
  outputImg = document.getElementById("outputImg");
  newElem = document.createElement("canvas");
  elemId = city + "-" + data_label;
  newElem.setAttribute("id", elemId);

  new Chart(newElem, {
    type: 'line',
    data: {
      labels: xaxis_data,
      datasets: [{
        label: data_label,
        fill: false,
        data: chart_data,
        borderWidth: 1
      }]
    },
    options: {
      responsive: true,
      scales: {
        y: {
          display: true,
          title: { display: true, text: data_label },
          beginAtZero: true
        },
        x: {
          display: true,
          title: { display: true, text: "Day" }
        }
      }
    }
  });

  outputImg.appendChild(newElem);
}

function get_city_status(city) {
  var xhttp;
  xhttp = new XMLHttpRequest();
  xhttp.onreadystatechange = function () {
    if (this.readyState == 4 && this.status == 200) {
      fieldData = JSON.parse(this.responseText);
      console.log(fieldData);
      console.log("-------");
      output_string = "";
      statusString = document.getElementById("status_string");
      statusString.innerHTML = "Output of " + city.id;
      // Clear the previous canvas elements;
      outputImg = document.getElementById("outputImg");
      outputImg.innerHTML = "";
      fieldTable = document.createElement("table");
      fieldTable.setAttribute("class", "table");
      if ('name' in fieldData) {
        nameTD = document.createElement("td");
        nameTD.innerHTML = "name";
        nameValTD = document.createElement("td");
        nameValTD.innerHTML = fieldData['name'];
        nameRow = document.createElement("tr");
        nameRow.appendChild(nameTD)
        nameRow.appendChild(nameValTD);
        fieldTable.appendChild(nameRow);
      }
      if ('month' in fieldData) {
        nameTD = document.createElement("td");
        nameTD.innerHTML = "month";
        nameValTD = document.createElement("td");
        nameValTD.innerHTML = fieldData['month'];
        nameRow = document.createElement("tr");
        nameRow.appendChild(nameTD)
        nameRow.appendChild(nameValTD);
        fieldTable.appendChild(nameRow);
      }
      if ('year' in fieldData) {
        nameTD = document.createElement("td");
        nameTD.innerHTML = "year";
        nameValTD = document.createElement("td");
        nameValTD.innerHTML = fieldData['year'];
        nameRow = document.createElement("tr");
        nameRow.appendChild(nameTD)
        nameRow.appendChild(nameValTD);
        fieldTable.appendChild(nameRow);
      }
      if ('params' in fieldData) {
        nameTD = document.createElement("td");
        nameTD.innerHTML = "params";
        nameValTD = document.createElement("td");
        nameValTD.innerHTML = fieldData['params'];
        nameRow = document.createElement("tr");
        nameRow.appendChild(nameTD)
        nameRow.appendChild(nameValTD);
        fieldTable.appendChild(nameRow);
      }
      outputImg.appendChild(fieldTable);

      // Show the image
      document.getElementById("status").setAttribute("style", "display:block;");

      //Hide the form
      document.getElementById("newRunFormDiv").setAttribute("style", "display:none;");
      document.getElementById("addCityFormDiv").setAttribute("style", "display:none;");

    }
  };

  url = "/status?city=" + city.id;
  xhttp.open("GET", url, true);
  xhttp.send();
}


// Assignment 4: show the graph(s) for exactly the selected parameters.
// - Parse server response key/value pairs
// - Ignore -9999 values
// - Convert stored tenths units → decimals (e.g., 411 → 41.1)
// - Add "(Celsius)" label for TMAX/TMIN
function get_city_weather_graphs(city) {
  var xhttp;
  xhttp = new XMLHttpRequest();
  xhttp.onreadystatechange = function () {
    if (this.readyState == 4 && this.status == 200) {
      const fieldData = JSON.parse(this.responseText);
      console.log(fieldData);
      console.log("-------");

      const statusString = document.getElementById("status_string");
      statusString.innerHTML = "Output of " + city.id;

      // Clear previous charts
      const outputImg = document.getElementById("outputImg");
      outputImg.innerHTML = '';

      // Example fieldData:
      // {'2023-08-TMAX': '411,406,400,...', '2023-08-TMIN': '256,261,...', '2023-08-PRCP': '-9999,...'}
      for (const [key, rawValue] of Object.entries(fieldData)) {
        // Only plot the time-series keys (skip meta keys if server sends any)
        if (typeof rawValue !== "string") continue;

        const parts = rawValue.split(",");
        const xaxis_vals = [];
        const values = [];

        for (let i = 0; i < parts.length; i++) {
          const v = parts[i].trim();
          if (v === "" || v === "-9999") continue;
          // Convert 411 -> 41.1 (data are stored in tenths)
          const dec = Number(v) / 10.0;
          if (!Number.isFinite(dec)) continue;

          // x-axis is day number (1-based)
          xaxis_vals.push(i + 1);
          values.push(dec);
        }

        // Pretty label: add units for TMAX/TMIN
        let label = key;
        if (key.includes("TMAX") || key.includes("TMIN")) {
          label = key + " (Celsius)";
        }

        console.log(city.id + " " + label + " " + values.length + " points");
        draw_chart(city.id, label, xaxis_vals, values);
      }

      // Show the image area
      document.getElementById("status").setAttribute("style", "display:block;");
      // Hide the form area
      document.getElementById("newRunFormDiv").setAttribute("style", "display:none;");
    }
  };

  const url = "/weather_params?city=" + city.id;
  xhttp.open("GET", url, true);
  xhttp.send();
}

function show_settings() {
  alert("To be done")
}

function logout() {
  var xhttp;
  xhttp = new XMLHttpRequest();
  xhttp.onreadystatechange = function () {
    if (this.readyState == 4 && this.status == 200) {
      //Reference: https://stackoverflow.com/questions/33914245/how-to-replace-the-entire-html-webpage-with-ajax-response
      $("html").html(xhttp.responseText);
      window.history.pushState("object or string", "Title", "/");
    }
  };

  url = "/logout"
  xhttp.open("GET", url, true);
  xhttp.send();
}

function display_new_run_form() {
  newRunFormDiv = document.getElementById("newRunFormDiv");
  newRunFormDiv.setAttribute("style", "display:block;");

  statusDiv = document.getElementById("status");
  statusDiv.setAttribute("style", "display:none;");

  document.getElementById("addCityFormDiv").setAttribute("style", "display:none;");
}

function display_add_city_form() {
  addCityFormDiv = document.getElementById("addCityFormDiv");
  addCityFormDiv.setAttribute("style", "display:block;");

  statusDiv = document.getElementById("status");
  statusDiv.setAttribute("style", "display:none;");

  document.getElementById("newRunForm").setAttribute("style", "display:none;");
}
