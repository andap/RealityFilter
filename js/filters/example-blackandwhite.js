(function(){

window.filters.push({
	name : 'blackandwhite',
	author : 'patcat',
	draw : function (canvas, context) {
	    // get the raw image data
		var imageData = context.getImageData(0, 0, canvas.width, canvas.height);
		var data = imageData.data;

        // ---------- Apply filter --------- //
		for (var i = 0; i < data.length; i += 4) {
			var red = data[i];
            var green = data[i + 1];
            var blue = data[i + 2];

            // Calculate luminance (perceived brightness)
            var luminance = (red * 0.299) + (green * 0.587) + (blue * 0.114);

            // Convert to three-tone black and white
            var grayValue;
            if (luminance > 175) {
                grayValue = 255;  // Bright areas
            } else if (luminance >= 100) {
                grayValue = 190;  // Mid-tones
            } else {
                grayValue = 0;    // Dark areas
            }

            data[i] = grayValue;
            data[i + 1] = grayValue;
            data[i + 2] = grayValue;
		}


        // paint the new data
		imageData.data = data;
		context.putImageData(imageData, 0, 0);
	}
});


}());