// Limit number input to maxlength
document.querySelectorAll('input[type="number"]').forEach(inputNumber => {
    inputNumber.oninput = () => {
        if (inputNumber.value.length > inputNumber.maxLength)
            inputNumber.value = inputNumber.value.slice(0, inputNumber.maxLength);
    };
});

let loanAmount = document.getElementById('amount');
let loanInterest = document.getElementById('interest');
let loanTenure = document.getElementById('loantenure');
let Calculate = document.getElementById('calculate');
let downloadPdfBtn = document.getElementById('downloadPdf');
let emiChartCtx = document.getElementById('emiChart').getContext('2d');

let chartInstance = null; // For storing chart reference

Calculate.onclick = (e) => {
    e.preventDefault();

    let isYear = document.getElementById('year').checked;
    let isMonth = document.getElementById('month').checked;
    let noOfMonths = 0;

    if (!isMonth && !isYear) {
        alert('Please select loan tenure type → Month or Year');
        return;
    }

    // Calculate number of months
    if (isYear) {
        noOfMonths = loanTenure.value * 12;
    } else {
        noOfMonths = parseInt(loanTenure.value);
    }

    let r = parseFloat(loanInterest.value) / 12 / 100; // monthly interest rate
    let p = parseFloat(loanAmount.value);
    let n = noOfMonths;

    if (isNaN(p) || isNaN(r) || isNaN(n) || p <= 0 || r < 0 || n <= 0) {
        alert("Please enter valid positive numbers for all inputs.");
        return;
    }

    // EMI formula: [P * r * (1 + r)^n] / [(1 + r)^n - 1]
    let emi = (p * r * Math.pow((1 + r), n)) / (Math.pow((1 + r), n) - 1);
    let totalPayment = emi * n;
    let totalInterest = totalPayment - p;

    // Display results
    document.getElementById('emi').innerHTML = '₹' + Math.round(emi);
    document.getElementById('totalInterest').innerHTML = '₹' + Math.round(totalInterest);
    document.getElementById('totalPayment').innerHTML = '₹' + Math.round(totalPayment);

    // Enable the download PDF button after calculation
    downloadPdfBtn.disabled = false;

    // Draw the chart
    drawChart(p, totalInterest, totalPayment);
};

// Function to draw the chart
function drawChart(principal, interest, total) {
    const labels = ['Principal Amount', 'Total Interest', 'Total Payment'];
    const data = {
        labels: labels,
        datasets: [{
            label: 'Amount in ₹',
            data: [principal, interest, total],
            backgroundColor: [
                'rgba(142, 68, 173, 0.7)',  // main color purple
                'rgba(241, 196, 15, 0.7)',  // yellow
                'rgba(52, 152, 219, 0.7)'   // blue
            ],
            borderColor: [
                'rgba(142, 68, 173, 1)',
                'rgba(241, 196, 15, 1)',
                'rgba(52, 152, 219, 1)'
            ],
            borderWidth: 1,
            hoverOffset: 30
        }]
    };

    const config = {
        type: 'doughnut',
        data: data,
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        font: {
                            size: 14
                        }
                    }
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return '₹' + context.parsed;
                        }
                    }
                }
            }
        }
    };

    // Destroy previous chart instance if exists to avoid overlap
    if (chartInstance) {
        chartInstance.destroy();
    }

    chartInstance = new Chart(emiChartCtx, config);
}

// PDF download button click event
downloadPdfBtn.onclick = () => {
    // Import the jsPDF instance (using the global namespace loaded from CDN)
    const { jsPDF } = window.jspdf;

    const doc = new jsPDF();

    // Title
    doc.setFontSize(18);
    doc.setTextColor('#8e44ad');
    doc.text("EMI Calculator Report", 14, 22);

    // Inputs info
    doc.setFontSize(12);
    doc.setTextColor(0);
    doc.text(`Loan Amount: Rs. ${loanAmount.value}`, 14, 40);
    doc.text(`Interest Rate: ${loanInterest.value}%`, 14, 50);
    doc.text(`Loan Tenure: ${loanTenure.value} ${document.getElementById('year').checked ? 'Years' : 'Months'}`, 14, 60);

    // Calculation results
    doc.setFontSize(14);
    doc.text("Calculation Results:", 14, 75);
 
    doc.setFontSize(12);
    doc.text(`EMI: Rs. ${document.getElementById('emi').innerText.replace('₹', '')}`, 14, 85);
    doc.text(`Total Interest: Rs. ${document.getElementById('totalInterest').innerText.replace('₹', '')}`, 14, 95);
    doc.text(`Total Payment: Rs. ${document.getElementById('totalPayment').innerText.replace('₹', '')}`, 14, 105);

    // Add the chart as an image below results
    // Get chart canvas and convert to base64 PNG
    const chartCanvas = document.getElementById('emiChart');
    const chartImage = chartCanvas.toDataURL('image/png');

    // Add image at position x=14, y=115, width=180, height=100
    doc.addImage(chartImage, 'PNG', 14, 115, 180, 100);

    // Save the PDF
    doc.save("EMI_Report.pdf");
};

  // Toggle the Color switcher
  document.querySelector('.switcher-btn').onclick = () =>{
    document.querySelector('.color-switcher').classList.toggle('active');
  };

  // Theme color buttons
  let themeButton = document.querySelectorAll('.theme-button');

  themeButton.forEach(color =>{
    
    color.addEventListener('click', () =>{
        let dataColor = color.getAttribute('data-color');
        document.querySelector(':root').style.setProperty('--main-color', dataColor);
    });
  });