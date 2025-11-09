(function(){

// Create a separate canvas for the color trail effect
var trailCanvas = document.createElement('canvas');
trailCanvas.width = 640;  // Typical webcam resolution
trailCanvas.height = 480;
var trailContext = trailCanvas.getContext('2d');

// Detect if a pixel is pink/magenta
function isPink(r, g, b) {
    var threshold = 30;
    // Pink has high red and blue, low green
    return (r > 150) && (b > 150) && (r - g > threshold) && (b - g > threshold);
}

window.filters.push({
	name : 'color flow',
	author : 'danmana',
	draw : function (canvas, context) {
	    // Get the current frame data
		var imageData = context.getImageData(0, 0, canvas.width, canvas.height);
		var data = imageData.data;

        // Resize trail canvas if needed
        if (trailCanvas.width !== canvas.width || trailCanvas.height !== canvas.height) {
            trailCanvas.width = canvas.width;
            trailCanvas.height = canvas.height;
        }

        // Get trail canvas data
		var trailImageData = trailContext.getImageData(0, 0, canvas.width, canvas.height);
		var trailData = trailImageData.data;

        // Process each pixel
		for (var i = 0; i < data.length; i += 4) {
			var red = data[i];
            var green = data[i + 1];
            var blue = data[i + 2];
            var alpha = trailData[i + 3];

            // If pixel is pink, add it to trail at full opacity
            if (isPink(red, green, blue)) {
                trailData[i] = red;
                trailData[i + 1] = green;
                trailData[i + 2] = blue;
                trailData[i + 3] = 255;
            } else {
                // Fade out trail (creates the "flow" effect)
                trailData[i + 3] = Math.floor(alpha * 0.85);
            }
		}

        // Draw the fading trail effect over the original image
		trailContext.putImageData(trailImageData, 0, 0);
		context.drawImage(trailCanvas, 0, 0);
	}
});

}());