(function(){

window.filters.push({
	name : 'challenge1',
	author : 'workshop',
	draw : function (canvas, context) {
		var imageData = context.getImageData(0, 0, canvas.width, canvas.height);
		var data = imageData.data;

		// TODO: Add a red tint by increasing the red channel by 50
		// Hint: Loop through pixels (i += 4) and modify data[i]

		context.putImageData(imageData, 0, 0);
	}
});

}());
